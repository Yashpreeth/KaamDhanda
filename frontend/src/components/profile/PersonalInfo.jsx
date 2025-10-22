import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Paper,
  Typography,
  Grid,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Avatar,
  IconButton,
} from '@mui/material';
import { Edit as EditIcon, PhotoCamera } from '@mui/icons-material';
import { updateProfile } from '../../features/profile/profileSlice';

const PersonalInfo = ({ profile }) => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    firstName: profile.firstName || '',
    lastName: profile.lastName || '',
    dateOfBirth: profile.dateOfBirth || '',
    gender: profile.gender || '',
    location: profile.location || '',
    preferredLocations: profile.preferredLocations || '',
    willingToRelocate: profile.willingToRelocate || false,
    linkedinUrl: profile.linkedinUrl || '',
    githubUrl: profile.githubUrl || '',
    portfolioUrl: profile.portfolioUrl || '',
    personalWebsite: profile.personalWebsite || '',
  });

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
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
    dispatch(updateProfile(formData));
    handleClose();
  };

  return (
    <>
      <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6">Personal Information</Typography>
          <Button
            startIcon={<EditIcon />}
            variant="outlined"
            onClick={handleOpen}
          >
            Edit
          </Button>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Avatar
            src={profile.photoUrl}
            sx={{ width: 100, height: 100, mr: 2 }}
          />
          <IconButton
            color="primary"
            aria-label="upload picture"
            component="label"
          >
            <input hidden accept="image/*" type="file" />
            <PhotoCamera />
          </IconButton>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Full Name
            </Typography>
            <Typography>
              {profile.firstName} {profile.lastName}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Gender
            </Typography>
            <Typography>{profile.gender}</Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Date of Birth
            </Typography>
            <Typography>
              {new Date(profile.dateOfBirth).toLocaleDateString()}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Location
            </Typography>
            <Typography>{profile.location}</Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary">
              Preferred Locations
            </Typography>
            <Typography>{profile.preferredLocations}</Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Willing to Relocate
            </Typography>
            <Typography>
              {profile.willingToRelocate ? 'Yes' : 'No'}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
              Social Links
            </Typography>
          </Grid>

          {profile.linkedinUrl && (
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary">
                LinkedIn
              </Typography>
              <Typography component="a" href={profile.linkedinUrl} target="_blank">
                {profile.linkedinUrl}
              </Typography>
            </Grid>
          )}

          {profile.githubUrl && (
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary">
                GitHub
              </Typography>
              <Typography component="a" href={profile.githubUrl} target="_blank">
                {profile.githubUrl}
              </Typography>
            </Grid>
          )}

          {profile.portfolioUrl && (
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Portfolio
              </Typography>
              <Typography component="a" href={profile.portfolioUrl} target="_blank">
                {profile.portfolioUrl}
              </Typography>
            </Grid>
          )}

          {profile.personalWebsite && (
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Personal Website
              </Typography>
              <Typography component="a" href={profile.personalWebsite} target="_blank">
                {profile.personalWebsite}
              </Typography>
            </Grid>
          )}
        </Grid>
      </Paper>

      {/* Edit Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Edit Personal Information</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  name="firstName"
                  label="First Name"
                  fullWidth
                  value={formData.firstName}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="lastName"
                  label="Last Name"
                  fullWidth
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="dateOfBirth"
                  label="Date of Birth"
                  type="date"
                  fullWidth
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    label="Gender"
                  >
                    <MenuItem value="male">Male</MenuItem>
                    <MenuItem value="female">Female</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="location"
                  label="Current Location"
                  fullWidth
                  value={formData.location}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="preferredLocations"
                  label="Preferred Locations"
                  fullWidth
                  value={formData.preferredLocations}
                  onChange={handleChange}
                  helperText="Separate multiple locations with commas"
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Willing to Relocate</InputLabel>
                  <Select
                    name="willingToRelocate"
                    value={formData.willingToRelocate}
                    onChange={handleChange}
                    label="Willing to Relocate"
                  >
                    <MenuItem value={true}>Yes</MenuItem>
                    <MenuItem value={false}>No</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                  Social Links
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="linkedinUrl"
                  label="LinkedIn URL"
                  fullWidth
                  value={formData.linkedinUrl}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="githubUrl"
                  label="GitHub URL"
                  fullWidth
                  value={formData.githubUrl}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="portfolioUrl"
                  label="Portfolio URL"
                  fullWidth
                  value={formData.portfolioUrl}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  name="personalWebsite"
                  label="Personal Website"
                  fullWidth
                  value={formData.personalWebsite}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save Changes
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

export default PersonalInfo;