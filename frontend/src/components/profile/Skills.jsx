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
  Chip,
  Box,
  Rating,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, DragHandle } from '@mui/icons-material';
import { addSkill, updateSkill, deleteSkill, updateTopSkills } from '../../features/profile/profileSlice';

const Skills = ({ skills }) => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    proficiency: 3,
    category: '',
    yearsOfExperience: '',
  });

  const topSkills = skills.filter(skill => skill.isTopSkill).sort((a, b) => a.priority - b.priority);
  const otherSkills = skills.filter(skill => !skill.isTopSkill);

  const handleOpen = (skill = null) => {
    if (skill) {
      setEditId(skill.id);
      setFormData({
        name: skill.name,
        proficiency: skill.proficiency,
        category: skill.category || '',
        yearsOfExperience: skill.yearsOfExperience || '',
      });
    } else {
      setEditId(null);
      setFormData({
        name: '',
        proficiency: 3,
        category: '',
        yearsOfExperience: '',
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditId(null);
    setFormData({
      name: '',
      proficiency: 3,
      category: '',
      yearsOfExperience: '',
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
      dispatch(updateSkill({ id: editId, skillData: formData }));
    } else {
      dispatch(addSkill(formData));
    }
    handleClose();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this skill?')) {
      dispatch(deleteSkill(id));
    }
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(topSkills);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const newTopSkillIds = items.map(item => item.id);
    dispatch(updateTopSkills(newTopSkillIds));
  };

  const handleToggleTopSkill = (skill) => {
    if (skill.isTopSkill) {
      const newTopSkills = topSkills.filter(s => s.id !== skill.id).map(s => s.id);
      dispatch(updateTopSkills(newTopSkills));
    } else if (topSkills.length < 5) {
      const newTopSkills = [...topSkills.map(s => s.id), skill.id];
      dispatch(updateTopSkills(newTopSkills));
    } else {
      alert('You can only have up to 5 top skills');
    }
  };

  return (
    <>
      <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Skills</Typography>
          <Button
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => handleOpen()}
          >
            Add Skill
          </Button>
        </Box>

        <Typography variant="subtitle1" gutterBottom>
          Top Skills
        </Typography>
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="topSkills">
            {(provided) => (
              <List {...provided.droppableProps} ref={provided.innerRef}>
                {topSkills.map((skill, index) => (
                  <Draggable key={skill.id} draggableId={skill.id.toString()} index={index}>
                    {(provided) => (
                      <ListItem
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        sx={{ backgroundColor: 'background.paper', mb: 1 }}
                      >
                        <DragHandle sx={{ mr: 2 }} />
                        <ListItemText
                          primary={skill.name}
                          secondary={
                            <Rating value={skill.proficiency} readOnly size="small" />
                          }
                        />
                        <ListItemSecondaryAction>
                          <IconButton onClick={() => handleOpen(skill)} size="small">
                            <EditIcon />
                          </IconButton>
                          <IconButton onClick={() => handleDelete(skill.id)} size="small">
                            <DeleteIcon />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </List>
            )}
          </Droppable>
        </DragDropContext>

        <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
          Other Skills
        </Typography>
        <Grid container spacing={1}>
          {otherSkills.map((skill) => (
            <Grid item key={skill.id}>
              <Chip
                label={skill.name}
                onClick={() => handleToggleTopSkill(skill)}
                onDelete={() => handleDelete(skill.id)}
                sx={{ m: 0.5 }}
              />
            </Grid>
          ))}
        </Grid>
      </Paper>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{editId ? 'Edit Skill' : 'Add Skill'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  name="name"
                  label="Skill Name"
                  fullWidth
                  required
                  value={formData.name}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    label="Category"
                  >
                    <MenuItem value="technical">Technical</MenuItem>
                    <MenuItem value="soft">Soft Skills</MenuItem>
                    <MenuItem value="language">Language</MenuItem>
                    <MenuItem value="tools">Tools & Software</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Typography component="legend">Proficiency Level</Typography>
                <Rating
                  name="proficiency"
                  value={formData.proficiency}
                  onChange={(event, newValue) => {
                    setFormData(prev => ({ ...prev, proficiency: newValue }));
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="yearsOfExperience"
                  label="Years of Experience"
                  type="number"
                  fullWidth
                  value={formData.yearsOfExperience}
                  onChange={handleChange}
                  inputProps={{ min: 0, step: 0.5 }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editId ? 'Save Changes' : 'Add Skill'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};

export default Skills;