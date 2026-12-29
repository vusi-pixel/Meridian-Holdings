import { readNewsletter } from '../../server/enquiry.js';
import { formHandler } from '../../server/netlify-form.js';

export default formHandler('newsletter', readNewsletter);
export const config = { path: '/api/newsletter', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
