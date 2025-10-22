import React from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  FormControl,
  FormLabel,
  Input,
  Switch,
  Select,
  useToast,
  Divider,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
  useColorModeValue,
  Badge,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import { updateCompanySettings, changeCompanyPassword, updateCompanySubscription } from '../../redux/slices/companySettingsSlice';

const NotificationSettings = ({ settings, onUpdate }) => {
  return (
    <VStack align="stretch" spacing={4}>
      <Heading size="md">Notification Settings</Heading>
      <FormControl display="flex" alignItems="center">
        <FormLabel mb="0">
          Email notifications for new applications
        </FormLabel>
        <Switch
          isChecked={settings.emailNotifications.newApplications}
          onChange={(e) => onUpdate('emailNotifications.newApplications', e.target.checked)}
        />
      </FormControl>
      <FormControl display="flex" alignItems="center">
        <FormLabel mb="0">
          Email notifications for messages
        </FormLabel>
        <Switch
          isChecked={settings.emailNotifications.messages}
          onChange={(e) => onUpdate('emailNotifications.messages', e.target.checked)}
        />
      </FormControl>
      <FormControl display="flex" alignItems="center">
        <FormLabel mb="0">
          Email digests for job performance
        </FormLabel>
        <Switch
          isChecked={settings.emailNotifications.jobPerformance}
          onChange={(e) => onUpdate('emailNotifications.jobPerformance', e.target.checked)}
        />
      </FormControl>
    </VStack>
  );
};

const PrivacySettings = ({ settings, onUpdate }) => {
  return (
    <VStack align="stretch" spacing={4}>
      <Heading size="md">Privacy Settings</Heading>
      <FormControl display="flex" alignItems="center">
        <FormLabel mb="0">
          Show company profile publicly
        </FormLabel>
        <Switch
          isChecked={settings.privacy.publicProfile}
          onChange={(e) => onUpdate('privacy.publicProfile', e.target.checked)}
        />
      </FormControl>
      <FormControl>
        <FormLabel>Profile visibility</FormLabel>
        <Select
          value={settings.privacy.profileVisibility}
          onChange={(e) => onUpdate('privacy.profileVisibility', e.target.value)}
        >
          <option value="public">Public</option>
          <option value="registered">Registered Users Only</option>
          <option value="private">Private</option>
        </Select>
      </FormControl>
    </VStack>
  );
};

const SecuritySettings = ({ settings, onUpdate, onPasswordChange }) => {
  return (
    <VStack align="stretch" spacing={4}>
      <Heading size="md">Security Settings</Heading>
      <FormControl display="flex" alignItems="center">
        <FormLabel mb="0">
          Two-factor authentication
        </FormLabel>
        <Switch
          isChecked={settings.security.twoFactorEnabled}
          onChange={(e) => onUpdate('security.twoFactorEnabled', e.target.checked)}
        />
      </FormControl>
      <Button onClick={onPasswordChange}>Change Password</Button>
    </VStack>
  );
};

const BillingSettings = ({ subscription, onUpgrade, onCancel }) => {
  return (
    <VStack align="stretch" spacing={4}>
      <Heading size="md">Billing & Subscription</Heading>
      <Box p={4} borderWidth="1px" borderRadius="md">
        <VStack align="stretch" spacing={3}>
          <HStack justify="space-between">
            <Text>Current Plan</Text>
            <Badge colorScheme={subscription.plan === 'free' ? 'gray' : 'blue'}>
              {subscription.plan.toUpperCase()}
            </Badge>
          </HStack>
          <HStack justify="space-between">
            <Text>Status</Text>
            <Badge colorScheme={subscription.status === 'active' ? 'green' : 'red'}>
              {subscription.status.toUpperCase()}
            </Badge>
          </HStack>
          {subscription.renewalDate && (
            <HStack justify="space-between">
              <Text>Renewal Date</Text>
              <Text>{new Date(subscription.renewalDate).toLocaleDateString()}</Text>
            </HStack>
          )}
          <Button
            colorScheme={subscription.plan === 'free' ? 'blue' : 'red'}
            onClick={subscription.plan === 'free' ? onUpgrade : onCancel}
          >
            {subscription.plan === 'free' ? 'Upgrade Plan' : 'Cancel Subscription'}
          </Button>
        </VStack>
      </Box>
    </VStack>
  );
};

const CompanySettings = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = React.useRef();

  const settings = useSelector((state) => state.companySettings.settings);
  const subscription = useSelector((state) => state.companySettings.subscription);
  const loading = useSelector((state) => state.companySettings.loading);

  const handleSettingUpdate = async (path, value) => {
    try {
      await dispatch(updateCompanySettings({ path, value })).unwrap();
      toast({
        title: 'Settings updated successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to update settings',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handlePasswordChange = async (oldPassword, newPassword) => {
    try {
      await dispatch(changeCompanyPassword({ oldPassword, newPassword })).unwrap();
      toast({
        title: 'Password changed successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to change password',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleSubscriptionUpgrade = async () => {
    try {
      await dispatch(updateCompanySubscription({ action: 'upgrade' })).unwrap();
      toast({
        title: 'Subscription upgraded successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to upgrade subscription',
        description: error,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleSubscriptionCancel = async () => {
    onOpen();
  };

  const confirmSubscriptionCancel = async () => {
    try {
      await dispatch(updateCompanySubscription({ action: 'cancel' })).unwrap();
      toast({
        title: 'Subscription cancelled successfully',
        description: 'Your subscription will remain active until the end of the billing period',
        status: 'success',
        duration: 3000,
      });
      onClose();
    } catch (error) {
      toast({
        title: 'Failed to cancel subscription',
        description: error,
        status: 'error',
        duration: 3000,
      });
    }
  };

  return (
    <Container maxW="3xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Heading size="lg">Company Settings</Heading>

        <Box
          p={6}
          bg={useColorModeValue('white', 'gray.700')}
          borderWidth="1px"
          borderRadius="lg"
        >
          <VStack spacing={8} align="stretch">
            <NotificationSettings
              settings={settings}
              onUpdate={handleSettingUpdate}
            />

            <Divider />

            <PrivacySettings
              settings={settings}
              onUpdate={handleSettingUpdate}
            />

            <Divider />

            <SecuritySettings
              settings={settings}
              onUpdate={handleSettingUpdate}
              onPasswordChange={() => {/* Handle password change */}}
            />

            <Divider />

            <BillingSettings
              subscription={subscription}
              onUpgrade={handleSubscriptionUpgrade}
              onCancel={handleSubscriptionCancel}
            />
          </VStack>
        </Box>
      </VStack>

      {/* Subscription Cancellation Confirmation Dialog */}
      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelRef}
        onClose={onClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader>
              Cancel Subscription
            </AlertDialogHeader>
            <AlertDialogBody>
              Are you sure you want to cancel your subscription? This will downgrade your account to the free plan at the end of your current billing period.
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose}>
                No, Keep Subscription
              </Button>
              <Button 
                colorScheme="red" 
                ml={3} 
                onClick={confirmSubscriptionCancel}
                isLoading={loading}
              >
                Yes, Cancel Subscription
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Container>
  );
};

export default CompanySettings;