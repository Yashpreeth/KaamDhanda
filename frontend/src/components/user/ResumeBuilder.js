import React from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Grid,
  Heading,
  Text,
  Button,
  useColorModeValue,
  Icon,
  Divider,
  Tag,
  TagLabel,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Select,
  Radio,
  RadioGroup,
  Stack,
  Badge,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  useDisclosure,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  SimpleGrid
} from '@chakra-ui/react';
import {
  MdAdd,
  MdEdit,
  MdDelete,
  MdDownload,
  MdPreview,
  MdStyle,
  MdTextFormat,
  MdColorLens,
  MdFormatSize
} from 'react-icons/md';

// Resume Templates
const RESUME_TEMPLATES = [
  {
    id: 'professional',
    name: 'Professional',
    description: 'Clean and traditional design suitable for any industry',
    preview: '/templates/professional.png'
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Contemporary layout with a creative touch',
    preview: '/templates/modern.png'
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Simple and elegant design focusing on content',
    preview: '/templates/minimal.png'
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Bold design for creative professionals',
    preview: '/templates/creative.png'
  }
];

// Color Schemes
const COLOR_SCHEMES = [
  { id: 'blue', name: 'Professional Blue', primary: '#2B6CB0', secondary: '#4299E1' },
  { id: 'gray', name: 'Classic Gray', primary: '#4A5568', secondary: '#718096' },
  { id: 'green', name: 'Nature Green', primary: '#2F855A', secondary: '#48BB78' },
  { id: 'purple', name: 'Creative Purple', primary: '#6B46C1', secondary: '#9F7AEA' }
];

const TemplatePreview = ({ template, isSelected, onSelect }) => {
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const selectedBg = useColorModeValue('blue.50', 'blue.900');

  return (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      p={4}
      cursor="pointer"
      onClick={() => onSelect(template.id)}
      bg={isSelected ? selectedBg : 'transparent'}
      borderColor={isSelected ? 'blue.500' : borderColor}
      _hover={{ borderColor: 'blue.500' }}
    >
      <VStack spacing={4}>
        <Box
          width="100%"
          height="150px"
          bg="gray.100"
          borderRadius="md"
          backgroundImage={`url(${template.preview})`}
          backgroundSize="cover"
          backgroundPosition="center"
        />
        <VStack spacing={1} align="start" width="100%">
          <Text fontWeight="bold">{template.name}</Text>
          <Text fontSize="sm" color="gray.500">
            {template.description}
          </Text>
        </VStack>
        {isSelected && (
          <Badge colorScheme="blue">Selected</Badge>
        )}
      </VStack>
    </Box>
  );
};

const ColorSchemeSelector = ({ selected, onChange }) => {
  return (
    <SimpleGrid columns={2} spacing={4}>
      {COLOR_SCHEMES.map((scheme) => (
        <Box
          key={scheme.id}
          p={4}
          borderWidth="1px"
          borderRadius="lg"
          cursor="pointer"
          onClick={() => onChange(scheme.id)}
          borderColor={selected === scheme.id ? scheme.primary : 'gray.200'}
          _hover={{ borderColor: scheme.primary }}
        >
          <VStack spacing={2}>
            <HStack spacing={2}>
              <Box
                w="20px"
                h="20px"
                borderRadius="full"
                bg={scheme.primary}
              />
              <Box
                w="20px"
                h="20px"
                borderRadius="full"
                bg={scheme.secondary}
              />
            </HStack>
            <Text fontSize="sm" fontWeight="medium">
              {scheme.name}
            </Text>
          </VStack>
        </Box>
      ))}
    </SimpleGrid>
  );
};

const FontSelector = ({ selected, onChange }) => {
  const fonts = [
    { id: 'inter', name: 'Inter', sample: 'Modern and clean' },
    { id: 'roboto', name: 'Roboto', sample: 'Professional and versatile' },
    { id: 'poppins', name: 'Poppins', sample: 'Contemporary and friendly' },
    { id: 'playfair', name: 'Playfair Display', sample: 'Elegant and sophisticated' }
  ];

  return (
    <VStack spacing={4} align="stretch">
      {fonts.map((font) => (
        <Box
          key={font.id}
          p={4}
          borderWidth="1px"
          borderRadius="lg"
          cursor="pointer"
          onClick={() => onChange(font.id)}
          borderColor={selected === font.id ? 'blue.500' : 'gray.200'}
          _hover={{ borderColor: 'blue.500' }}
        >
          <HStack justify="space-between">
            <VStack align="start" spacing={1}>
              <Text fontWeight="bold">{font.name}</Text>
              <Text fontSize="sm" color="gray.500" fontFamily={font.id}>
                {font.sample}
              </Text>
            </VStack>
            <Radio isChecked={selected === font.id} />
          </HStack>
        </Box>
      ))}
    </VStack>
  );
};

const SectionEditor = ({ section, onUpdate, onDelete }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [title, setTitle] = React.useState(section.title);
  const [content, setContent] = React.useState(section.content);

  const handleSave = () => {
    onUpdate({ ...section, title, content });
    onClose();
  };

  return (
    <>
      <Box
        p={4}
        borderWidth="1px"
        borderRadius="lg"
        position="relative"
      >
        <HStack justify="space-between" mb={2}>
          <Heading size="sm">{section.title}</Heading>
          <HStack>
            <Button
              size="sm"
              leftIcon={<Icon as={MdEdit} />}
              onClick={onOpen}
            >
              Edit
            </Button>
            <Button
              size="sm"
              colorScheme="red"
              variant="ghost"
              leftIcon={<Icon as={MdDelete} />}
              onClick={() => onDelete(section.id)}
            >
              Delete
            </Button>
          </HStack>
        </HStack>
        <Text noOfLines={3}>{section.content}</Text>
      </Box>

      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Edit Section</ModalHeader>
          <ModalBody>
            <VStack spacing={4}>
              <FormControl>
                <FormLabel>Section Title</FormLabel>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Content</FormLabel>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={8}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="blue" onClick={handleSave}>
              Save Changes
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

const ResumeBuilder = ({
  profile,
  isLoading = false,
  onSave,
  onPreview,
  onDownload
}) => {
  const toast = useToast();
  const [template, setTemplate] = React.useState('professional');
  const [colorScheme, setColorScheme] = React.useState('blue');
  const [font, setFont] = React.useState('inter');
  const [sections, setSections] = React.useState([
    {
      id: 'summary',
      title: 'Professional Summary',
      content: profile.about || ''
    },
    {
      id: 'experience',
      title: 'Work Experience',
      content: profile.experiences?.map(exp => `${exp.title} at ${exp.company}`).join('\n') || ''
    },
    {
      id: 'education',
      title: 'Education',
      content: profile.education?.map(edu => `${edu.degree} from ${edu.institution}`).join('\n') || ''
    },
    {
      id: 'skills',
      title: 'Skills',
      content: profile.skills?.map(skill => skill.name).join(', ') || ''
    }
  ]);

  const handleAddSection = () => {
    setSections([
      ...sections,
      {
        id: `custom-${Date.now()}`,
        title: 'New Section',
        content: ''
      }
    ]);
  };

  const handleUpdateSection = (updatedSection) => {
    setSections(sections.map(section =>
      section.id === updatedSection.id ? updatedSection : section
    ));
  };

  const handleDeleteSection = (sectionId) => {
    setSections(sections.filter(section => section.id !== sectionId));
  };

  const handleSave = async () => {
    try {
      await onSave({
        template,
        colorScheme,
        font,
        sections
      });
      toast({
        title: 'Resume saved successfully',
        status: 'success',
        duration: 2000
      });
    } catch (error) {
      toast({
        title: 'Error saving resume',
        description: error.message,
        status: 'error',
        duration: 3000
      });
    }
  };

  return (
    <Container maxW="6xl" py={8}>
      <VStack spacing={8} align="stretch">
        <HStack justify="space-between">
          <Heading size="lg">Resume Builder</Heading>
          <HStack spacing={4}>
            <Button
              leftIcon={<Icon as={MdPreview} />}
              onClick={onPreview}
            >
              Preview
            </Button>
            <Button
              leftIcon={<Icon as={MdDownload} />}
              colorScheme="blue"
              onClick={onDownload}
            >
              Download
            </Button>
          </HStack>
        </HStack>

        <Tabs>
          <TabList>
            <Tab><Icon as={MdStyle} mr={2} /> Template</Tab>
            <Tab><Icon as={MdColorLens} mr={2} /> Style</Tab>
            <Tab><Icon as={MdTextFormat} mr={2} /> Content</Tab>
          </TabList>

          <TabPanels>
            {/* Template Selection */}
            <TabPanel>
              <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
                {RESUME_TEMPLATES.map((tmpl) => (
                  <TemplatePreview
                    key={tmpl.id}
                    template={tmpl}
                    isSelected={template === tmpl.id}
                    onSelect={setTemplate}
                  />
                ))}
              </SimpleGrid>
            </TabPanel>

            {/* Style Customization */}
            <TabPanel>
              <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={8}>
                <Box>
                  <Heading size="md" mb={4}>Color Scheme</Heading>
                  <ColorSchemeSelector
                    selected={colorScheme}
                    onChange={setColorScheme}
                  />
                </Box>
                <Box>
                  <Heading size="md" mb={4}>Font Style</Heading>
                  <FontSelector
                    selected={font}
                    onChange={setFont}
                  />
                </Box>
              </Grid>
            </TabPanel>

            {/* Content Sections */}
            <TabPanel>
              <VStack spacing={4} align="stretch">
                <Button
                  leftIcon={<Icon as={MdAdd} />}
                  onClick={handleAddSection}
                  alignSelf="flex-end"
                >
                  Add Section
                </Button>
                {sections.map((section) => (
                  <SectionEditor
                    key={section.id}
                    section={section}
                    onUpdate={handleUpdateSection}
                    onDelete={handleDeleteSection}
                  />
                ))}
              </VStack>
            </TabPanel>
          </TabPanels>
        </Tabs>

        <Divider />

        <HStack justify="flex-end" spacing={4}>
          <Button onClick={handleSave} colorScheme="blue">
            Save Resume
          </Button>
        </HStack>
      </VStack>
    </Container>
  );
};

export default ResumeBuilder;