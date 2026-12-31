var recipients = [
  "proconcomprehensiveacademy@gmail.com",
  "admin@proconacademy.com",
  "admin.jaytech@gmail.com"
];
// Best-effort per-instance protection; use Vercel Firewall for shared rate limits.
var requestWindows = new Map();
var rateLimitWindowMs = 15 * 60 * 1000;
var maxRequestsPerWindow = 5;
var maxTrackedAddresses = 5000;

function respond(res, status, data) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(status).json(data);
}

function clean(value, maxLength, preserveLines) {
  if (typeof value !== "string") return "";
  var pattern = preserveLines ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g;
  return value.replace(/\r\n?/g, "\n").replace(pattern, "").trim().slice(0, maxLength);
}

function isRateLimited(req) {
  var now = Date.now();
  var forwardedFor = req.headers["x-vercel-forwarded-for"] ||
    req.headers["x-forwarded-for"] ||
    req.headers["x-real-ip"];
  var address = typeof forwardedFor === "string" && forwardedFor.trim()
    ? forwardedFor.trim().split(",")[0]
    : "unknown";
  var window = requestWindows.get(address);

  if (!window || window.resetAt <= now) {
    if (requestWindows.size >= maxTrackedAddresses) {
      requestWindows.forEach(function (entry, key) {
        if (entry.resetAt <= now) requestWindows.delete(key);
      });
    }
    if (requestWindows.size >= maxTrackedAddresses) return true;
    requestWindows.set(address, { count: 1, resetAt: now + rateLimitWindowMs });
    return false;
  }

  if (window.count >= maxRequestsPerWindow) return true;
  window.count += 1;
  return false;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, { error: "Use POST to submit an enquiry." });
  }

  var origin = req.headers.origin;
  var host = req.headers.host;
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return respond(res, 403, { error: "Enquiries must be submitted from the academy website." });
      }
    } catch (error) {
      return respond(res, 403, { error: "The request origin is invalid." });
    }
  }

  var body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (error) {
      return respond(res, 400, { error: "The enquiry details are not valid JSON." });
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return respond(res, 400, { error: "Please submit valid enquiry details." });
  }
  if (clean(body.website, 200, false)) {
    return respond(res, 400, { error: "Please leave the extra field empty." });
  }

  var name = clean(body.name, 120, false);
  var phone = clean(body.phone, 40, false);
  var email = clean(body.email, 254, false);
  var child = clean(body.child, 120, false);
  var level = clean(body.level, 40, false);
  var message = clean(body.message, 4000, true);
  var allowedLevels = ["", "Daycare", "Day-care", "Nursery", "Primary", "Secondary"];

  if (name.length < 2) {
    return respond(res, 400, { error: "Please enter your name." });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return respond(res, 400, { error: "Please enter a valid email address so we can send you a confirmation." });
  }
  if (!allowedLevels.includes(level)) {
    return respond(res, 400, { error: "Please choose a valid school level." });
  }
  if (message.length < 8) {
    return respond(res, 400, { error: "Please include a message of at least 8 characters." });
  }
  if (isRateLimited(req)) {
    res.setHeader("Retry-After", String(rateLimitWindowMs / 1000));
    return respond(res, 429, { error: "Too many enquiries were sent from this connection. Please try again in 15 minutes." });
  }

  var apiKey = process.env.RESEND_API_KEY;
  var from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error("Enquiry email is not configured: set RESEND_API_KEY and RESEND_FROM_EMAIL.");
    return respond(res, 503, { error: "Email delivery is not configured yet. Please contact the school directly." });
  }

  var text = [
    "New website enquiry for Procon Comprehensive Academy",
    "",
    "Name: " + name,
    "Phone: " + (phone || "Not provided"),
    "Email: " + (email || "Not provided"),
    "Child: " + (child || "Not provided"),
    "Level: " + (level || "Not specified"),
    "",
    "Message:",
    message
  ].join("\n");

  try {
    var emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: from,
        to: recipients,
        subject: "New website enquiry | Procon Comprehensive Academy",
        text: text,
        reply_to: email || undefined
      })
    });

    if (!emailResponse.ok) {
      var providerError = await emailResponse.text();
      console.error("Resend rejected an enquiry email:", emailResponse.status, providerError);
      return respond(res, 502, { error: "The email service could not send your enquiry. Please try again later." });
    }

    var confirmationSent = false;
    if (email) {
      try {
        var confirmationResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + apiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: from,
            to: [email],
            subject: "We received your enquiry | Procon Comprehensive Academy",
            text: [
              "Hello " + name + ",",
              "",
              "Your enquiry has been sent to Procon Comprehensive Academy. Our team will get back to you shortly.",
              "",
              "For your reference, your message was:",
              message,
              "",
              "Procon Comprehensive Academy"
            ].join("\n")
          })
        });
        confirmationSent = confirmationResponse.ok;
        if (!confirmationSent) {
          console.error("Resend could not deliver the enquiry confirmation:", confirmationResponse.status, await confirmationResponse.text());
        }
      } catch (confirmationError) {
        console.error("Enquiry confirmation email request failed:", confirmationError);
      }
    }

    return respond(res, 200, { ok: true, confirmationSent: confirmationSent });
  } catch (error) {
    console.error("Enquiry email request failed:", error);
    return respond(res, 502, { error: "We could not reach the email service. Please try again later." });
  }
};
