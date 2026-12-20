const express = require('express');
const { body, param } = require('express-validator');
const controller = require('../controllers/job.controller');
const studyTaskController = require('../controllers/studyTask.controller');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const Job = require('../models/Job');

const router = express.Router();

// Every route in this file needs a valid login token
router.use(protect);

const idRule = param('id').isMongoId().withMessage('Invalid job ID');

// Rules shared by create and update. All optional: only checked if sent.
const sharedRules = [
  body('link')
    .optional({ values: 'falsy' }).trim()
    .isURL({ require_protocol: true })
    .withMessage('Link must be a valid URL starting with http:// or https://'),
  body('deadline')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Deadline must be a valid date, e.g. 2026-12-31'),
  body('followUpDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Follow-up date must be a valid date'),
  body('status')
    .optional()
    .isIn(Job.STATUSES)
    .withMessage(`Status must be one of: ${Job.STATUSES.join(', ')}`),
  body('requiredSkills')
    .optional()
    .isArray({ max: 50 })
    .withMessage('Required skills must be a list of up to 50 skills'),
  body('salary.min').optional({ values: 'null' }).isFloat({ min: 0 }).withMessage('Minimum salary must be 0 or more'),
  body('salary.max').optional({ values: 'null' }).isFloat({ min: 0 }).withMessage('Maximum salary must be 0 or more'),
];

const createRules = [
  body('company').trim().notEmpty().withMessage('Company is required')
    .isLength({ max: 100 }).withMessage('Company must be at most 100 characters'),
  body('role').trim().notEmpty().withMessage('Role is required')
    .isLength({ max: 100 }).withMessage('Role must be at most 100 characters'),
  ...sharedRules,
];

const updateRules = [
  body('company').optional().trim().notEmpty().withMessage('Company cannot be empty')
    .isLength({ max: 100 }).withMessage('Company must be at most 100 characters'),
  body('role').optional().trim().notEmpty().withMessage('Role cannot be empty')
    .isLength({ max: 100 }).withMessage('Role must be at most 100 characters'),
  ...sharedRules,
];

router
  .route('/')
  .get(controller.getJobs)
  .post(createRules, validate, controller.createJob);

router
  .route('/:id')
  .get(idRule, validate, controller.getJob)
  .put(idRule, updateRules, validate, controller.updateJob)
  .delete(idRule, validate, controller.deleteJob);

router.patch(
  '/:id/status',
  idRule,
  body('status').isIn(Job.STATUSES).withMessage(`Status must be one of: ${Job.STATUSES.join(', ')}`),
  validate,
  controller.updateJobStatus
);

const taskIdRule = param('taskId').isMongoId().withMessage('Invalid task ID');

const taskLinkRule = body('resourceLink')
  .optional({ values: 'falsy' }).trim()
  .isURL({ require_protocol: true })
  .withMessage('Resource link must be a valid URL starting with http:// or https://');

const taskCreateRules = [
  body('topic').trim().notEmpty().withMessage('Topic is required')
    .isLength({ max: 100 }).withMessage('Topic must be at most 100 characters'),
  taskLinkRule,
];

const taskUpdateRules = [
  body('topic').optional().trim().notEmpty().withMessage('Topic cannot be empty')
    .isLength({ max: 100 }).withMessage('Topic must be at most 100 characters'),
  body('done').optional().isBoolean().withMessage('Done must be true or false'),
  taskLinkRule,
];

router.get('/:id/skill-gap', idRule, validate, studyTaskController.getSkillGap);
router.post('/:id/generate-tasks', idRule, validate, studyTaskController.generateTasks);
router.post('/:id/tasks', idRule, taskCreateRules, validate, studyTaskController.addTask);
router.patch('/:id/tasks/:taskId', idRule, taskIdRule, taskUpdateRules, validate, studyTaskController.updateTask);
router.delete('/:id/tasks/:taskId', idRule, taskIdRule, validate, studyTaskController.deleteTask);

module.exports = router;