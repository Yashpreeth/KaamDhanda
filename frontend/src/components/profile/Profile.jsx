import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Container, Grid, Paper, Typography, LinearProgress } from '@mui/material';
import { getProfile } from '../../features/profile/profileSlice';
import PersonalInfo from './PersonalInfo';
import Education from './Education';
import Experience from './Experience';
import Skills from './Skills';
import Projects from './Projects';

const Profile = () => {
  const dispatch = useDispatch();
  const { profile, loading, error } = useSelector((state) => state.profile);

  useEffect(() => {
    dispatch(getProfile());
  }, [dispatch]);

  if (loading) {
    return <LinearProgress />;
  }

  if (error) {
    return (
      <Container>
        <Typography color="error">{error}</Typography>
      </Container>
    );
  }

  if (!profile) {
    return (
      <Container>
        <Typography>No profile data available</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        {/* Profile Completion */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
              Profile Completion
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Box sx={{ width: '100%', mr: 1 }}>
                <LinearProgress 
                  variant="determinate" 
                  value={profile.profileCompletion} 
                  sx={{ height: 10, borderRadius: 5 }}
                />
              </Box>
              <Box sx={{ minWidth: 35 }}>
                <Typography variant="body2" color="text.secondary">
                  {`${Math.round(profile.profileCompletion)}%`}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Personal Information */}
        <Grid item xs={12}>
          <PersonalInfo profile={profile} />
        </Grid>

        {/* Education */}
        <Grid item xs={12}>
          <Education education={profile.education} />
        </Grid>

        {/* Experience */}
        <Grid item xs={12}>
          <Experience experience={profile.experience} />
        </Grid>

        {/* Skills */}
        <Grid item xs={12} md={6}>
          <Skills skills={profile.skills} />
        </Grid>

        {/* Projects */}
        <Grid item xs={12} md={6}>
          <Projects projects={profile.projects} />
        </Grid>
      </Grid>
    </Container>
  );
};

export default Profile;