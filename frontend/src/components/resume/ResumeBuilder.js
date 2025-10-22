import React, { useEffect } from 'react';
import { Box, Stepper, Step, StepLabel, Button, Container, useToast } from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectCurrentStep,
  selectSteps,
  setCurrentStep,
  saveResume,
  analyzeResume,
  selectError
} from '../../redux/slices/resumeBuilderSlice';

// Import step components
import BasicInfoForm from './steps/BasicInfoForm';
import EducationForm from './steps/EducationForm';
import ExperienceForm from './steps/ExperienceForm';
import SkillsForm from './steps/SkillsForm';
import ProjectsForm from './steps/ProjectsForm';
import AdditionalSectionsForm from './steps/AdditionalSectionsForm';
import FinalizeResume from './steps/FinalizeResume';

const ResumeBuilder = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const currentStep = useSelector(selectCurrentStep);
  const steps = useSelector(selectSteps);
  const error = useSelector(selectError);

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  }, [error, toast]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      dispatch(setCurrentStep(currentStep + 1));
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      dispatch(setCurrentStep(currentStep - 1));
    }
  };

  const handleSave = async () => {
    await dispatch(saveResume());
    await dispatch(analyzeResume());
    toast({
      title: 'Resume Saved',
      description: 'Your resume has been saved successfully.',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <BasicInfoForm />;
      case 1:
        return <EducationForm />;
      case 2:
        return <ExperienceForm />;
      case 3:
        return <SkillsForm />;
      case 4:
        return <ProjectsForm />;
      case 5:
        return <AdditionalSectionsForm />;
      case 6:
        return <FinalizeResume />;
      default:
        return null;
    }
  };

  return (
    <Container maxW="container.xl" py={8}>
      <Box mb={8}>
        <Stepper activeStep={currentStep} orientation="horizontal">
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      <Box mb={8}>{renderStepContent()}</Box>

      <Box display="flex" justifyContent="space-between" mt={4}>
        <Button
          isDisabled={currentStep === 0}
          onClick={handleBack}
          variant="outline"
        >
          Back
        </Button>

        <Box>
          <Button onClick={handleSave} colorScheme="blue" mr={4}>
            Save Progress
          </Button>
          {currentStep < steps.length - 1 ? (
            <Button onClick={handleNext} colorScheme="teal">
              Next
            </Button>
          ) : (
            <Button onClick={handleSave} colorScheme="green">
              Finalize Resume
            </Button>
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default ResumeBuilder;