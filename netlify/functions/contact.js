import { readContact } from '../../server/enquiry.js';
import { formHandler } from '../../server/netlify-form.js';

export default formHandler('contact', readContact);
export const config = { path: '/api/contact', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
