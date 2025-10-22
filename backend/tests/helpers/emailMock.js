const sinon = require('sinon');
const emailService = require('../../src/services/emailService.js');

export const mockEmailService = () => {
  const emailStub = {
    sent: [],
    reset() {
      this.sent = [];
    }
  };

  sinon.stub(emailService, 'sendEmail').callsFake(async (to, subject, html) => {
    emailStub.sent.push({ to, subject, html });
    return Promise.resolve();
  });

  return emailStub;
};

export const restoreEmailService = () => {
  if (emailService.sendEmail.restore) {
    emailService.sendEmail.restore();
  }
};