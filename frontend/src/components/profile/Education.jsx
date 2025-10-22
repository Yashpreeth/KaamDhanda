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
  CardActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { addEducation, updateEducation, deleteEducation } from '../../features/profile/profileSlice';

const Education = ({ education }) => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    institution: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    grade: '',
    activities: '',
    description: '',
  });

  const handleOpen = (edu = null) => {
    if (edu) {
      setEditId(edu.id);
      setFormData({
        institution: edu.institution,
        degree: edu.degree,
        field: edu.field,
        startDate: edu.startDate.split('T')[0],
        endDate: edu.endDate ? edu.endDate.split('T')[0] : '',
        grade: edu.grade || '',
        activities: edu.activities || '',
        description: edu.description || '',
      });
    } else {
      setEditId(null);
      setFormData({
        institution: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        grade: '',
        activities: '',
        description: '',
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditId(null);
    setFormData({
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      grade: '',
      activities: '',
      description: '',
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
      dispatch(updateEducation({ id: editId, educationData: formData }));
    } else {
      dispatch(addEducation(formData));
    }
    handleClose();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this education record?')) {
      dispatch(deleteEducation(id));
    }
  };

  return (
    <>
      <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Education</Typography>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => handleOpen()}
          >
            Add Education
          </Button>
        </Box>

        <Grid container spacing={2}>
          {education.map((edu) => (
            <Grid item xs={12} key={edu.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h6" gutterBottom>
                      {edu.institution}
                    </Typography>
                    <Box>
                      <IconButton onClick={() => handleOpen(edu)} size="small">
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(edu.id)} size="small">
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                  <Typography variant="subtitle1" gutterBottom>
                    {edu.degree} in {edu.field}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {new Date(edu.startDate).toLocaleDateString()} - 
                    {edu.endDate ? new Date(edu.endDate).toLocaleDateString() : 'Present'}
                  </Typography>
                  {edu.grade && (
                    <Typography variant="body2" gutterBottom>
                      Grade: {edu.grade}
                    </Typography>
                  )}
                  {edu.activities && (
                    <Typography variant="body2" gutterBottom>
                      Activities: {edu.activities}
                    </Typography>
                  )}
                  {edu.description && (
                    <Typography variant="body2">
                      {edu.description}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>{editId ? 'Edit Education' : 'Add Education'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  name="institution"
                  label="Institution"
                  fullWidth
                  required
                  value={formData.institution}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="degree"
                  label="Degree"
                  fullWidth
                  required
                  value={formData.degree}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="field"
                  label="Field of Study"
                  fullWidth
                  required
                  value={formData.field}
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
                  value={formData.endDate}
                  onChange={handleChange}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="grade"
                  label="Grade"
                  fullWidth
                  value={formData.grade}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="activities"
                  label="Activities and Societies"
                  fullWidth
                  multiline
                  rows={2}
                  value={formData.activities}
                  onChange={handleChange}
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
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editId ? 'Save Changes' : 'Add Education'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

export default Education;