const express = require('express');
const { body, param } = require('express-validator');
const controller = require('../controllers/skill.controller');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const Skill = require('../models/Skill');

const router = express.Router();

// Every route in this file needs a valid login token
router.use(protect);

const idRule = param('id').isMongoId().withMessage('Invalid skill ID');

const levelRule = body('level')
  .optional()
  .isIn(Skill.LEVELS)
  .withMessage(`Level must be one of: ${Skill.LEVELS.join(', ')}`);

const createRules = [
  body('name').trim().notEmpty().withMessage('Skill name is required')
    .isLength({ max: 50 }).withMessage('Skill name must be at most 50 characters'),
  levelRule,
];

const updateRules = [
  body('name').optional().trim().notEmpty().withMessage('Skill name cannot be empty')
    .isLength({ max: 50 }).withMessage('Skill name must be at most 50 characters'),
  levelRule,
];

router
  .route('/')
  .get(controller.getSkills)
  .post(createRules, validate, controller.createSkill);

router
  .route('/:id')
  .put(idRule, updateRules, validate, controller.updateSkill)
  .delete(idRule, validate, controller.deleteSkill);

module.exports = router;