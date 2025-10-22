import React from 'react';
import {
  Box,
  VStack,
  Heading,
  Text,
  Button,
  Grid,
  Image,
  useToast,
  Progress,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  List,
  ListItem,
  ListIcon,
  Tag,
  Wrap,
  WrapItem
} from '@chakra-ui/react';
import { CheckCircleIcon, WarningIcon } from '@chakra-ui/icons';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectCurrentResume,
  selectTemplates,
  selectSelectedTemplate,
  selectAnalysis,
  saveResume,
  analyzeResume,
  selectTemplate
} from '../../../redux/slices/resumeBuilderSlice';

const FinalizeResume = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const currentResume = useSelector(selectCurrentResume);
  const templates = useSelector(selectTemplates);
  const selectedTemplate = useSelector(selectSelectedTemplate);
  const analysis = useSelector(selectAnalysis);
  const [isGenerating, setIsGenerating] = React.useState(false);

  React.useEffect(() => {
    // Analyze resume when component mounts
    dispatch(analyzeResume(currentResume));
  }, [dispatch, currentResume]);

  const handleTemplateSelect = (templateId) => {
    dispatch(selectTemplate(templateId));
  };

  const handleGenerateResume = async () => {
    setIsGenerating(true);
    try {
      await dispatch(saveResume()).unwrap();
      toast({
        title: 'Resume Generated',
        description: 'Your resume has been generated successfully.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      // You would typically handle the PDF download or preview here
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate resume. Please try again.',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const calculateCompletionScore = () => {
    const sections = {
      basics: currentResume.basics,
      education: currentResume.education,
      experience: currentResume.experience,
      skills: currentResume.skills,
      projects: currentResume.projects
    };

    const sectionScores = {
      basics: Object.values(sections.basics).filter(Boolean).length / Object.keys(sections.basics).length,
      education: sections.education.length > 0 ? 1 : 0,
      experience: sections.experience.length > 0 ? 1 : 0,
      skills: sections.skills.length > 0 ? 1 : 0,
      projects: sections.projects.length > 0 ? 1 : 0
    };

    const totalScore = Object.values(sectionScores).reduce((acc, score) => acc + score, 0);
    return (totalScore / Object.keys(sectionScores).length) * 100;
  };

  const completionScore = calculateCompletionScore();

  return (
    <Box p={4}>
      <Heading size="lg" mb={6}>Finalize Resume</Heading>

      {/* Completion Progress */}
      <Box mb={8}>
        <Text fontSize="lg" fontWeight="bold" mb={2}>
          Resume Completion: {completionScore.toFixed(1)}%
        </Text>
        <Progress
          value={completionScore}
          colorScheme={completionScore < 70 ? 'orange' : 'green'}
          size="lg"
          mb={2}
        />
        
        {completionScore < 100 && (
          <Alert status="warning" mt={2}>
            <AlertIcon />
            <AlertTitle>Incomplete Sections</AlertTitle>
            <AlertDescription>
              Please complete all sections for the best results.
            </AlertDescription>
          </Alert>
        )}
      </Box>

      {/* Resume Analysis */}
      {analysis && (
        <Box mb={8}>
          <Heading size="md" mb={4}>Resume Analysis</Heading>
          
          {/* Strength Score */}
          <Text fontSize="lg" mb={2}>
            Strength Score: {analysis.score}/100
          </Text>
          
          {/* Keywords Match */}
          <Box mb={4}>
            <Text fontWeight="bold" mb={2}>Matching Keywords</Text>
            <Wrap>
              {analysis.keywordMatch.map((keyword, index) => (
                <WrapItem key={index}>
                  <Tag colorScheme="green">{keyword}</Tag>
                </WrapItem>
              ))}
            </Wrap>
          </Box>

          {/* Missing Keywords */}
          {analysis.missingKeywords.length > 0 && (
            <Box mb={4}>
              <Text fontWeight="bold" mb={2}>Suggested Keywords</Text>
              <Wrap>
                {analysis.missingKeywords.map((keyword, index) => (
                  <WrapItem key={index}>
                    <Tag colorScheme="orange">{keyword}</Tag>
                  </WrapItem>
                ))}
              </Wrap>
            </Box>
          )}

          {/* Improvement Suggestions */}
          <Box mb={4}>
            <Text fontWeight="bold" mb={2}>Suggestions for Improvement</Text>
            <List spacing={2}>
              {analysis.suggestions.map((suggestion, index) => (
                <ListItem key={index} display="flex">
                  <ListIcon as={WarningIcon} color="orange.500" mt={1} />
                  <Text>{suggestion}</Text>
                </ListItem>
              ))}
            </List>
          </Box>
        </Box>
      )}

      {/* Template Selection */}
      <Box mb={8}>
        <Heading size="md" mb={4}>Choose Template</Heading>
        <Grid templateColumns="repeat(auto-fill, minmax(200px, 1fr))" gap={4}>
          {templates.map((template) => (
            <Box
              key={template.id}
              border="2px"
              borderColor={selectedTemplate === template.id ? 'blue.500' : 'gray.200'}
              borderRadius="md"
              p={4}
              cursor="pointer"
              onClick={() => handleTemplateSelect(template.id)}
            >
              <Image
                src={`/templates/${template.id}.png`}
                alt={template.name}
                mb={2}
                fallbackSrc="https://via.placeholder.com/150"
              />
              <Text fontWeight="bold">{template.name}</Text>
              <Text fontSize="sm" color="gray.600">
                {template.description}
              </Text>
            </Box>
          ))}
        </Grid>
      </Box>

      {/* Action Buttons */}
      <Box>
        <Button
          colorScheme="blue"
          size="lg"
          width="full"
          onClick={handleGenerateResume}
          isLoading={isGenerating}
          loadingText="Generating Resume..."
          disabled={completionScore < 70}
        >
          Generate Resume
        </Button>
        
        {completionScore < 70 && (
          <Alert status="error" mt={4}>
            <AlertIcon />
            <AlertDescription>
              Please complete at least 70% of your resume before generating.
            </AlertDescription>
          </Alert>
        )}
      </Box>
    </Box>
  );
};

export default FinalizeResume;