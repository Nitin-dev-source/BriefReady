import { analyzeRequestSchema } from '../validation/briefSchema.js';
import { generateStructuredBrief } from '../services/aiService.js';

export async function analyzeBrief(req, res, next) {
  try {
    const parsed = analyzeRequestSchema.safeParse(req.body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return res.status(400).json({
        error: firstIssue?.message || 'Invalid request input.',
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    // Preserve the original client request verbatim
    const result = await generateStructuredBrief(parsed.data.requestText);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}
