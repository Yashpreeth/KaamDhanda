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
  Switch,
  FormControlLabel,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { addExperience, updateExperience, deleteExperience } from '../../features/profile/profileSlice';

const Experience = ({ experience }) => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    location: '',
    startDate: '',
    endDate: '',
    current: false,
    description: '',
    skills: '',
    achievements: '',
  });

  const handleOpen = (exp = null) => {
    if (exp) {
      setEditId(exp.id);
      setFormData({
        company: exp.company,
        position: exp.position,
        location: exp.location,
        startDate: exp.startDate.split('T')[0],
        endDate: exp.endDate ? exp.endDate.split('T')[0] : '',
        current: exp.current || false,
        description: exp.description || '',
        skills: exp.skills || '',
        achievements: exp.achievements || '',
      });
    } else {
      setEditId(null);
      setFormData({
        company: '',
        position: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        description: '',
        skills: '',
        achievements: '',
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditId(null);
    setFormData({
      company: '',
      position: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      skills: '',
      achievements: '',
    });
  };

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'current' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId) {
      dispatch(updateExperience({ id: editId, experienceData: formData }));
    } else {
      dispatch(addExperience(formData));
    }
    handleClose();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this experience?')) {
      dispatch(deleteExperience(id));
    }
  };

  return (
    <>
      <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Experience</Typography>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => handleOpen()}
          >
            Add Experience
          </Button>
        </Box>

        <Grid container spacing={2}>
          {experience.map((exp) => (
            <Grid item xs={12} key={exp.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography variant="h6" gutterBottom>
                        {exp.position}
                      </Typography>
                      <Typography variant="subtitle1" gutterBottom>
                        {exp.company}
                      </Typography>
                    </Box>
                    <Box>
                      <IconButton onClick={() => handleOpen(exp)} size="small">
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(exp.id)} size="small">
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {exp.location}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {new Date(exp.startDate).toLocaleDateString()} - 
                    {exp.current ? 'Present' : exp.endDate ? new Date(exp.endDate).toLocaleDateString() : ''}
                  </Typography>

                  {exp.description && (
                    <Typography variant="body2" paragraph>
                      {exp.description}
                    </Typography>
                  )}

                  {exp.skills && (
                    <Typography variant="body2" paragraph>
                      <strong>Skills:</strong> {exp.skills}
                    </Typography>
                  )}

                  {exp.achievements && (
                    <Typography variant="body2">
                      <strong>Key Achievements:</strong> {exp.achievements}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>{editId ? 'Edit Experience' : 'Add Experience'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  name="company"
                  label="Company"
                  fullWidth
                  required
                  value={formData.company}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="position"
                  label="Position"
                  fullWidth
                  required
                  value={formData.position}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="location"
                  label="Location"
                  fullWidth
                  required
                  value={formData.location}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="startDate"
                  label="Start Date"
                  type="date"
                  fullWidth
                  required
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
                  disabled={formData.current}
                  value={formData.endDate}
                  onChange={handleChange}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.current}
                      onChange={handleChange}
                      name="current"
                    />
                  }
                  label="Current Position"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="description"
                  label="Description"
                  fullWidth
                  multiline
                  rows={3}
                  value={formData.description}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="skills"
                  label="Skills Used"
                  fullWidth
                  value={formData.skills}
                  onChange={handleChange}
                  helperText="Separate skills with commas"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="achievements"
                  label="Key Achievements"
                  fullWidth
                  multiline
                  rows={2}
                  value={formData.achievements}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editId ? 'Save Changes' : 'Add Experience'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

export default Experience;