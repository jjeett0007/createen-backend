export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLayout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>${escapeHtml(title)}</title></head>
<body style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 24px;">
  <div style="border-bottom: 2px solid #111827; padding-bottom: 12px; margin-bottom: 20px;">
    <strong style="font-size: 18px; letter-spacing: 0.5px;">CREATEEN</strong>
  </div>
  ${bodyHtml}
  <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 28px 0 16px;" />
  <p style="font-size: 12px; color: #6b7280;">Createen Digital Learning Platform</p>
</body>
</html>`;
}

export class EmailTemplateRenderer {
  welcome(name: string): RenderedEmail {
    const safeName = escapeHtml(name);
    const subject = 'Welcome to Createen';
    const html = wrapLayout(
      subject,
      `<p>Hi ${safeName},</p><p>Welcome to Createen! Your account is ready and you can explore our flagship learning programs.</p>`,
    );
    const text = `Hi ${name},\n\nWelcome to Createen! Your account is ready and you can explore our flagship learning programs.`;
    return { subject, html, text };
  }

  verification(name: string, verificationUrl: string): RenderedEmail {
    const safeName = escapeHtml(name);
    const safeUrl = escapeHtml(verificationUrl);
    const subject = 'Verify your Createen email address';
    const html = wrapLayout(
      subject,
      `<p>Hi ${safeName},</p><p>Please verify your email address by clicking the link below:</p><p><a href="${safeUrl}" style="display:inline-block;padding:10px 18px;background:#111827;color:#ffffff;text-decoration:none;border-radius:4px;">Verify Email</a></p><p>If you did not create an account, you can ignore this message.</p>`,
    );
    const text = `Hi ${name},\n\nVerify your email address using this link:\n${verificationUrl}`;
    return { subject, html, text };
  }

  loginNotification(name: string, loginAt: Date, ipAddress?: string): RenderedEmail {
    const safeName = escapeHtml(name);
    const timestamp = loginAt.toISOString();
    const ipLine = ipAddress ? ` from IP ${escapeHtml(ipAddress)}` : '';
    const subject = 'New sign-in to your Createen account';
    const html = wrapLayout(
      subject,
      `<p>Hi ${safeName},</p><p>We noticed a new sign-in to your account at <strong>${escapeHtml(timestamp)}</strong>${ipLine}.</p><p>If this was not you, please reset your password immediately.</p>`,
    );
    const text = `Hi ${name},\n\nNew sign-in detected at ${timestamp}${ipAddress ? ` from IP ${ipAddress}` : ''}. If this wasn't you, reset your password immediately.`;
    return { subject, html, text };
  }

  passwordReset(name: string, resetUrl: string): RenderedEmail {
    const safeName = escapeHtml(name);
    const safeUrl = escapeHtml(resetUrl);
    const subject = 'Reset your Createen password';
    const html = wrapLayout(
      subject,
      `<p>Hi ${safeName},</p><p>We received a request to reset your password. Use the link below (valid for 1 hour):</p><p><a href="${safeUrl}" style="display:inline-block;padding:10px 18px;background:#111827;color:#ffffff;text-decoration:none;border-radius:4px;">Reset Password</a></p><p>If you didn't request this, no action is needed.</p>`,
    );
    const text = `Hi ${name},\n\nReset your password using this link (valid for 1 hour):\n${resetUrl}`;
    return { subject, html, text };
  }

  purchaseReceipt(input: {
    name: string;
    programTitle: string;
    amountFormatted: string;
    receiptId: string;
  }): RenderedEmail {
    const subject = `Payment Receipt — ${input.programTitle}`;
    const html = wrapLayout(
      subject,
      `<p>Hi ${escapeHtml(input.name)},</p><p>Thank you for purchasing <strong>${escapeHtml(input.programTitle)}</strong>.</p><ul><li><strong>Receipt ID:</strong> ${escapeHtml(input.receiptId)}</li><li><strong>Amount Paid:</strong> ${escapeHtml(input.amountFormatted)}</li></ul><p>Your PDF receipt is attached to this email, and your course access is now active.</p>`,
    );
    const text = `Hi ${input.name},\n\nThank you for purchasing ${input.programTitle}.\nReceipt ID: ${input.receiptId}\nAmount Paid: ${input.amountFormatted}\n\nYour PDF receipt is attached and your course access is active.`;
    return { subject, html, text };
  }

  courseCompletion(name: string, programTitle: string): RenderedEmail {
    const subject = `Congratulations on completing ${programTitle}!`;
    const html = wrapLayout(
      subject,
      `<p>Hi ${escapeHtml(name)},</p><p>Congratulations on completing all lessons in <strong>${escapeHtml(programTitle)}</strong>!</p>`,
    );
    const text = `Hi ${name},\n\nCongratulations on completing ${programTitle}!`;
    return { subject, html, text };
  }

  certificateIssued(input: {
    name: string;
    programTitle: string;
    verificationCode: string;
    downloadUrl: string;
  }): RenderedEmail {
    const subject = `Your Certificate for ${input.programTitle}`;
    const html = wrapLayout(
      subject,
      `<p>Hi ${escapeHtml(input.name)},</p><p>Your certificate for <strong>${escapeHtml(input.programTitle)}</strong> has been issued.</p><p><strong>Verification Code:</strong> ${escapeHtml(input.verificationCode)}</p><p><a href="${escapeHtml(input.downloadUrl)}">Download Certificate</a></p>`,
    );
    const text = `Hi ${input.name},\n\nYour certificate for ${input.programTitle} is ready.\nVerification Code: ${input.verificationCode}\nDownload: ${input.downloadUrl}`;
    return { subject, html, text };
  }

  courseUpdate(name: string, programTitle: string, summary: string): RenderedEmail {
    const subject = `Course Update: ${programTitle}`;
    const html = wrapLayout(
      subject,
      `<p>Hi ${escapeHtml(name)},</p><p>There is an update to <strong>${escapeHtml(programTitle)}</strong>:</p><p>${escapeHtml(summary)}</p>`,
    );
    const text = `Hi ${name},\n\nUpdate to ${programTitle}:\n${summary}`;
    return { subject, html, text };
  }

  newCourseAlert(name: string, programTitle: string, programUrl: string): RenderedEmail {
    const subject = `New Program Available: ${programTitle}`;
    const html = wrapLayout(
      subject,
      `<p>Hi ${escapeHtml(name)},</p><p>A new program is now live on Createen: <strong>${escapeHtml(programTitle)}</strong>.</p><p><a href="${escapeHtml(programUrl)}">View Program</a></p>`,
    );
    const text = `Hi ${name},\n\nA new program is now live on Createen: ${programTitle}\nExplore it here: ${programUrl}`;
    return { subject, html, text };
  }
}
