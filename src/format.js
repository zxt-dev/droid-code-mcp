import * as prettier from 'prettier';

const PARSERS = { javascript: 'babel', js: 'babel', typescript: 'typescript', ts: 'typescript', json: 'json', html: 'html', css: 'css', scss: 'scss', markdown: 'markdown', md: 'markdown', yaml: 'yaml', yml: 'yaml' };

export async function formatCode(language, code) {
  const parser = PARSERS[String(language || '').toLowerCase()];
  if (!parser) throw new Error('unsupported language "' + language + '"');
  return prettier.format(code, { parser });
}
