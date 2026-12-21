
const dns = require("dns").promises;
const ipaddr = require("ipaddr.js");
const { Agent, fetch } = require("undici");

const MAX_REDIRECTS = 5;
const REDIRECT_STATUS_CODES = new Set([301, 302, 303, 307, 308]);

// Well-known NAT64 prefix: 64:ff9b::/96
const NAT64_PREFIX = ipaddr.parse("64:ff9b::");

class UnsafeTargetError extends Error {
  constructor(message) {
    super(message);
    this.name = "UnsafeTargetError";
    this.statusCode = 400;
  }
}

// Check whether an IP address is private, reserved, or otherwise unsafe.
function isUnsafeIp(ip) {
  if (!ipaddr.isValid(ip)) {
    return true;
  }

  let address = ipaddr.parse(ip);

  // Convert IPv4-mapped IPv6 addresses into normal IPv4.
  if (
    address.kind() === "ipv6" &&
    address.isIPv4MappedAddress()
  ) {
    address = address.toIPv4Address();
  }

  // Handle DNS64/NAT64 addresses.
  // Example: 64:ff9b::808:808 represents 8.8.8.8.
  if (
    address.kind() === "ipv6" &&
    address.match(NAT64_PREFIX, 96)
  ) {
    const bytes = address.toByteArray();

    // Extract the embedded IPv4 address from the final 4 bytes.
    const embeddedIPv4 = ipaddr.parse(
      `${bytes[12]}.${bytes[13]}.${bytes[14]}.${bytes[15]}`
    );

    // Allow NAT64 only if the embedded IPv4 address is public.
    return embeddedIPv4.range() !== "unicast";
  }

  // Block all non-public IPv4 and IPv6 ranges.
  return address.range() !== "unicast";
}

// Validate URL and resolve its hostname safely.
async function validateTargetUrl(targetUrl) {
  let parsedUrl;

  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    throw new UnsafeTargetError("Invalid URL");
  }

  if (
    parsedUrl.protocol !== "http:" &&
    parsedUrl.protocol !== "https:"
  ) {
    throw new UnsafeTargetError(
      "Only HTTP and HTTPS URLs are allowed"
    );
  }

  let hostname = parsedUrl.hostname
    .toLowerCase()
    .replace(/\.$/, "");

  if (hostname.startsWith("[") && hostname.endsWith("]")) {
    hostname = hostname.slice(1, -1);
  }

  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost")
  ) {
    throw new UnsafeTargetError("Local addresses are not allowed");
  }

  // Resolve all DNS records.
  const addresses = await dns.lookup(hostname, {
    all: true,
  });

  if (!addresses || addresses.length === 0) {
    throw new Error("Hostname could not be resolved");
  }

  // Reject the hostname if ANY resolved address is unsafe.
  for (const address of addresses) {
    if (isUnsafeIp(address.address)) {
      throw new UnsafeTargetError(
        "Private or reserved network addresses are not allowed"
      );
    }
  }

  // Pin the connection to a validated address.
  const selectedAddress = addresses[0];

  return {
    address: selectedAddress.address,
    family: selectedAddress.family,
  };
}

// Prevent DNS rebinding by pinning the connection to the validated IP.
function createPinnedDispatcher(address, family) {
  return new Agent({
    connect: {
      lookup(hostname, options, callback) {
        if (options?.all) {
          callback(null, [
            {
              address,
              family,
            },
          ]);
          return;
        }

        callback(null, address, family);
      },
    },
  });
}

// Fetch URL while validating every redirect destination.
async function fetchWithSafeRedirects(targetUrl, signal) {
  let currentUrl = targetUrl;

  for (
    let redirectCount = 0;
    redirectCount <= MAX_REDIRECTS;
    redirectCount++
  ) {
    const validatedTarget = await validateTargetUrl(currentUrl);

    const dispatcher = createPinnedDispatcher(
      validatedTarget.address,
      validatedTarget.family
    );

    try {
      const response = await fetch(currentUrl, {
        method: "GET",
        signal,
        redirect: "manual",
        dispatcher,
      });

      const isRedirect = REDIRECT_STATUS_CODES.has(
        response.status
      );

      if (!isRedirect) {
        if (response.body) {
          await response.body.cancel();
        }

        return {
          success: response.ok,
          statusCode: response.status,
        };
      }

      const location = response.headers.get("location");

      if (response.body) {
        await response.body.cancel();
      }

      if (!location) {
        return {
          success: false,
          statusCode: response.status,
        };
      }

      if (redirectCount === MAX_REDIRECTS) {
        throw new Error("Too many redirects");
      }

      currentUrl = new URL(location, currentUrl).toString();
    } finally {
      await dispatcher.close();
    }
  }

  throw new Error("Too many redirects");
}

// Main monitor check function.
async function checkMonitor(monitor) {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, monitor.timeoutMs);

  const startedAt = Date.now();

  try {
    const result = await fetchWithSafeRedirects(
      monitor.url,
      controller.signal
    );

    const responseTime = Date.now() - startedAt;

    return {
      success: result.success,
      statusCode: result.statusCode,
      responseTime,
      errorMessage: null,
    };
  } catch (error) {
    // Keep security errors separate from normal website failures.
    if (error.name === "UnsafeTargetError") {
      throw error;
    }

    const responseTime = Date.now() - startedAt;

    return {
      success: false,
      statusCode: null,
      responseTime,
      errorMessage:
        error.name === "AbortError"
          ? "Request timed out"
          : error.message,
    };
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = checkMonitor;
