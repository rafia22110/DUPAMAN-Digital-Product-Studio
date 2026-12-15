export const recipient = 'rafiargsnti221169@gmail.com';

export function composeLinks(subject: string, body: string) {
  const title = encodeURIComponent(subject.replace(/[\r\n]+/g, ' '));
  const gmail = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + recipient + '&su=' + title;
  const mailto = 'mailto:' + recipient + '?subject=' + title;
  const content = '&body=' + encodeURIComponent(body.replace(/\r?\n/g, '\r\n'));
  // Some desktop handlers discard the end of long URLs. Keep the full draft for manual paste.
  const needsPaste = gmail.length + content.length > 1800;
  return {
    gmail: gmail + (needsPaste ? '' : content),
    mailto: mailto + (needsPaste ? '' : content),
    needsPaste,
  };
}
