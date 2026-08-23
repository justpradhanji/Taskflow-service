async function sendMockEmail({ to, subject, body }) {
  console.log(`[MOCK EMAIL] To: ${to} | Subject: ${subject}\n${body}`);
  return { sent: true, to, subject };
}

module.exports = {
  sendMockEmail,
};
