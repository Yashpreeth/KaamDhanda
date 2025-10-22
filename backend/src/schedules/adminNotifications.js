import cron from 'node-cron';
import notificationService from '../services/notificationService.js';

// Schedule daily admin summary at 9:00 AM every day
cron.schedule('0 9 * * *', async () => {
  console.log('Sending daily admin summary...');
  await notificationService.sendDailyAdminSummary();
});