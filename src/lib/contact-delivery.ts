import { validateEnquiry } from './validation';
import { estimateWorkOrder, formatEstimate, validateWorkOrder } from './work-orders';
import { recipient } from './mail-draft';

export interface ContactService {
  CONTACT_MAIL?: Pick<SendEmail, 'send'>;
  CONTACT_LIMIT?: Pick<RateLimit, 'limit'>;
}

export async function deliverContact(input: unknown, key: string, service: ContactService) {
  const result =
    input && typeof input === 'object' && 'projectType' in input
      ? validateWorkOrder(input)
      : validateEnquiry(input);
  if (!result.ok) return 400;
  const data = result.data;
  if (data.website || /[<>,;\r\n]/.test(data.email) || /[\r\n]/.test(data.name)) return 400;
  if (!service.CONTACT_MAIL || !service.CONTACT_LIMIT) return 503;
  if (!(await service.CONTACT_LIMIT.limit({ key })).success) return 429;
  const type = 'scope' in data ? data.projectType : data.interest;
  const text = [
    'Name: ' + data.name,
    'Email: ' + data.email,
    data.company && 'Company: ' + data.company,
    'Project: ' + type,
    data.budget && 'Budget: ' + data.budget,
    data.timeline && 'Timing: ' + data.timeline,
    ...('scope' in data
      ? [
          'Indicative estimate: ' + formatEstimate(estimateWorkOrder(data)),
          '\nGoals\n' + data.goals,
          '\nScope\n' + data.scope,
        ]
      : ['\n' + data.message]),
  ]
    .filter(Boolean)
    .join('\n');
  const receipt = await service.CONTACT_MAIL.send({
    to: recipient,
    from: 'contact@forms.dupaman.com',
    replyTo: data.email,
    subject: 'DUPAMAN · ' + type + ' · ' + data.name,
    text,
  });
  return receipt?.messageId ? 200 : 502;
}
