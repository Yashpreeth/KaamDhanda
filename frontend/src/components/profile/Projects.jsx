import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Paper,
  Typography,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Card,
  CardContent,
  Box,
  Chip,
  Link,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { addProject, updateProject, deleteProject } from '../../features/profile/profileSlice';

const Projects = ({ projects }) => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    technologies: '',
    startDate: '',
    endDate: '',
    projectUrl: '',
    githubUrl: '',
    demoUrl: '',
    highlights: '',
  });

  const handleOpen = (project = null) => {
    if (project) {
      setEditId(project.id);
      setFormData({
        title: project.title,
        description: project.description || '',
        technologies: project.technologies || '',
        startDate: project.startDate ? project.startDate.split('T')[0] : '',
        endDate: project.endDate ? project.endDate.split('T')[0] : '',
        projectUrl: project.projectUrl || '',
        githubUrl: project.githubUrl || '',
        demoUrl: project.demoUrl || '',
        highlights: project.highlights || '',
      });
    } else {
      setEditId(null);
      setFormData({
        title: '',
        description: '',
        technologies: '',
        startDate: '',
        endDate: '',
        projectUrl: '',
        githubUrl: '',
        demoUrl: '',
        highlights: '',
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditId(null);
    setFormData({
      title: '',
      description: '',
      technologies: '',
      startDate: '',
      endDate: '',
      projectUrl: '',
      githubUrl: '',
      demoUrl: '',
      highlights: '',
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId) {
      dispatch(updateProject({ id: editId, projectData: formData }));
    } else {
      dispatch(addProject(formData));
    }
    handleClose();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      dispatch(deleteProject(id));
    }
  };

  return (
    <>
      <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Projects</Typography>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => handleOpen()}
          >
            Add Project
          </Button>
        </Box>

        <Grid container spacing={2}>
          {projects.map((project) => (
            <Grid item xs={12} key={project.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" gutterBottom>
                      {project.title}
                    </Typography>
                    <Box>
                      <IconButton onClick={() => handleOpen(project)} size="small">
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(project.id)} size="small">
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>

                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {project.startDate && `${new Date(project.startDate).toLocaleDateString()} - `}
                    {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'Present'}
                  </Typography>

                  <Typography variant="body2" paragraph>
                    {project.description}
                  </Typography>

                  {project.technologies && (
                    <Box sx={{ mb: 1 }}>
                      {project.technologies.split(',').map((tech, index) => (
                        <Chip
                          key={index}
                          label={tech.trim()}
                          size="small"
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      ))}
                    </Box>
                  )}

                  {project.highlights && (
                    <Typography variant="body2" paragraph>
                      <strong>Highlights:</strong>
                      <ul style={{ marginTop: 4 }}>
                        {project.highlights.split('\n').map((highlight, index) => (
                          <li key={index}>{highlight.trim()}</li>
                        ))}
                      </ul>
                    </Typography>
                  )}

                  <Box sx={{ mt: 1 }}>
                    {project.projectUrl && (
                      <Link href={project.projectUrl} target="_blank" sx={{ mr: 2 }}>
                        Project Link
                      </Link>
                    )}
                    {project.githubUrl && (
                      <Link href={project.githubUrl} target="_blank" sx={{ mr: 2 }}>
                        GitHub
                      </Link>
                    )}
                    {project.demoUrl && (
                      <Link href={project.demoUrl} target="_blank">
                        Live Demo
                      </Link>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>{editId ? 'Edit Project' : 'Add Project'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  name="title"
                  label="Project Title"
                  fullWidth
                  required
                  value={formData.title}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="startDate"
                  label="Start Date"
                  type="date"
                  fullWidth
                  value={formData.startDate}
                  onChange={handleChange}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="endDate"
                  label="End Date"
                  type="date"
                  fullWidth
                  value={formData.endDate}
                  onChange={handleChange}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="description"
                  label="Description"
                  fullWidth
                  multiline
                  rows={3}
                  required
                  value={formData.description}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="technologies"
                  label="Technologies Used"
                  fullWidth
                  value={formData.technologies}
                  onChange={handleChange}
                  helperText="Separate technologies with commas"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="highlights"
                  label="Key Highlights"
                  fullWidth
                  multiline
                  rows={3}
                  value={formData.highlights}
                  onChange={handleChange}
                  helperText="Enter each highlight on a new line"
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  name="projectUrl"
                  label="Project URL"
                  fullWidth
                  value={formData.projectUrl}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  name="githubUrl"
                  label="GitHub URL"
                  fullWidth
                  value={formData.githubUrl}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  name="demoUrl"
                  label="Demo URL"
                  fullWidth
                  value={formData.demoUrl}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editId ? 'Save Changes' : 'Add Project'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

export default Projects;