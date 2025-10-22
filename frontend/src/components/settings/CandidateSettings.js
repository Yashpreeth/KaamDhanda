import React, { useState } from 'react';
import {
  Box,
  Container,
  VStack,
  Heading,
  Button,
  FormControl,
  FormLabel,
  Input,
  Switch,
  Select,
  useToast,
  Divider,
  useColorModeValue,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  updateCandidateSettings, 
  changeCandidatePassword
} from '../../redux/slices/candidateSettingsSlice';

const NotificationSettings = ({ settings, onUpdate }) => {
  return (
    <VStack align="stretch" spacing={4}>
      <Heading size="md">Notification Settings</Heading>
      <FormControl display="flex" alignItems="center">
        <FormLabel mb="0">
          Email notifications for job matches
        </FormLabel>
        <Switch
          isChecked={settings.emailNotifications.jobMatches}
          onChange={(e) => onUpdate('emailNotifications.jobMatches', e.target.checked)}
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
          Email notifications for application updates
        </FormLabel>
        <Switch
          isChecked={settings.emailNotifications.applicationUpdates}
          onChange={(e) => onUpdate('emailNotifications.applicationUpdates', e.target.checked)}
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
          Show profile to employers
        </FormLabel>
        <Switch
          isChecked={settings.privacy.visibleToEmployers}
          onChange={(e) => onUpdate('privacy.visibleToEmployers', e.target.checked)}
        />
      </FormControl>
      <FormControl>
        <FormLabel>Resume visibility</FormLabel>
        <Select
          value={settings.privacy.resumeVisibility}
          onChange={(e) => onUpdate('privacy.resumeVisibility', e.target.value)}
        >
          <option value="public">Visible to all employers</option>
          <option value="approved">Only visible after I approve</option>
          <option value="private">Only visible when I apply</option>
        </Select>
      </FormControl>
      <FormControl>
        <FormLabel>Profile searchability</FormLabel>
        <Select
          value={settings.privacy.searchable}
          onChange={(e) => onUpdate('privacy.searchable', e.target.value)}
        >
          <option value="always">Always searchable</option>
          <option value="actively-looking">Only when actively looking</option>
          <option value="never">Never searchable</option>
        </Select>
      </FormControl>
    </VStack>
  );
};

const JobPreferences = ({ preferences, onUpdate }) => {
  return (
    <VStack align="stretch" spacing={4}>
      <Heading size="md">Job Preferences</Heading>
      <FormControl>
        <FormLabel>Job type preferences</FormLabel>
        <Select
          value={preferences.jobType}
          onChange={(e) => onUpdate('preferences.jobType', e.target.value)}
        >
          <option value="full-time">Full-time</option>
          <option value="part-time">Part-time</option>
          <option value="contract">Contract</option>
          <option value="internship">Internship</option>
          <option value="any">Any</option>
        </Select>
      </FormControl>
      <FormControl>
        <FormLabel>Remote work preference</FormLabel>
        <Select
          value={preferences.remotePreference}
          onChange={(e) => onUpdate('preferences.remotePreference', e.target.value)}
        >
          <option value="remote-only">Remote only</option>
          <option value="hybrid">Hybrid</option>
          <option value="on-site">On-site</option>
          <option value="any">Any</option>
        </Select>
      </FormControl>
      <FormControl display="flex" alignItems="center">
        <FormLabel mb="0">
          Open to relocation
        </FormLabel>
        <Switch
          isChecked={preferences.openToRelocation}
          onChange={(e) => onUpdate('preferences.openToRelocation', e.target.checked)}
        />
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

const CandidateSettings = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '' });

  const settings = useSelector((state) => state.candidateSettings.settings);
  const preferences = useSelector((state) => state.candidateSettings.preferences);
  const loading = useSelector((state) => state.candidateSettings.loading);

  const handleSettingUpdate = async (path, value) => {
    try {
      await dispatch(updateCandidateSettings({ path, value })).unwrap();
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

  const handlePasswordChange = async () => {
    try {
      await dispatch(changeCandidatePassword(passwordData)).unwrap();
      toast({
        title: 'Password changed successfully',
        status: 'success',
        duration: 3000,
      });
      setIsChangingPassword(false);
      setPasswordData({ oldPassword: '', newPassword: '' });
    } catch (error) {
      toast({
        title: 'Failed to change password',
        description: error,
        status: 'error',
        duration: 3000,
      });
    }
  };

  return (
    <Container maxW="3xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Heading size="lg">Candidate Settings</Heading>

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

            <JobPreferences
              preferences={preferences}
              onUpdate={handleSettingUpdate}
            />

            <Divider />

            <SecuritySettings
              settings={settings}
              onUpdate={handleSettingUpdate}
              onPasswordChange={() => setIsChangingPassword(true)}
            />
          </VStack>
        </Box>
      </VStack>

      {/* Password Change Modal */}
      <Modal isOpen={isChangingPassword} onClose={() => setIsChangingPassword(false)}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Change Password</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <FormControl>
                <FormLabel>Current Password</FormLabel>
                <Input
                  type="password"
                  value={passwordData.oldPassword}
                  onChange={(e) => setPasswordData({
                    ...passwordData,
                    oldPassword: e.target.value
                  })}
                />
              </FormControl>
              <FormControl>
                <FormLabel>New Password</FormLabel>
                <Input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({
                    ...passwordData,
                    newPassword: e.target.value
                  })}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button 
              colorScheme="blue" 
              mr={3} 
              onClick={handlePasswordChange}
              isLoading={loading}
            >
              Change Password
            </Button>
            <Button variant="ghost" onClick={() => setIsChangingPassword(false)}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default CandidateSettings;