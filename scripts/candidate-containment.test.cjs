const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const functions = path.join(__dirname, '../netlify/functions');
const routes = ['get-candidate', 'candidate-registration', 'part2-registration', 'candidate-auth-send', 'candidate-auth-verify', 'candidate-availability', 'candidate-documents', 'candidate-holiday', 'candidate-me', 'candidate-perm-checklist', 'candidate-referral', 'candidate-shifts', 'create-rtw-check', 'get-document-url', 'job-apply', 'parse-cv', 'direct-employment-registration', 'send-holiday-verification', 'submit-holiday-request', 'verify-holiday-code'];
const unavailable = () => { throw new Error('Unexpected database, network, provider or filesystem operation'); };
const inert = new Proxy(function () {}, { get: (_target, name) => name === 'then' ? undefined : /^(connect|query|sendMail|request|writeFile|readFile|getObject|putObject)$/.test(String(name)) ? unavailable : inert, apply: () => inert, construct: () => inert });
function sandbox() {
  const module = { exports: {} };
  return { exports: module.exports, module, Buffer, URL, URLSearchParams, process: { env: { WEBSITE_API_KEY: 'synthetic-known-key', CANDIDATE_PORTAL_ENABLED: 'true' } }, console: { log() {}, warn() {}, error() {} }, fetch: unavailable, setTimeout: unavailable, setInterval: unavailable, require: (name) => ['crypto', 'node:crypto'].includes(name) ? require('node:crypto') : ['fs', 'fs/promises', 'https', 'http', 'node:fs'].includes(name) ? new Proxy({}, { get: () => unavailable }) : inert };
}
function load(route) {
  const helper = sandbox();
  vm.runInNewContext(fs.readFileSync(path.join(functions, 'registrationToken.js'), 'utf8'), helper, { timeout: 1000 });
  const context = sandbox();
  const stub = context.require;
  context.require = (name) => name === './registrationToken' ? helper.module.exports : stub(name);
  vm.runInNewContext(fs.readFileSync(path.join(functions, route + '.js'), 'utf8'), context, { filename: route + '.js', timeout: 1000 });
  return context.module.exports.handler;
}
for (const route of routes) {
  for (const method of ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']) {
    test(`${route} blocks ${method} before side effects`, async () => {
      const handler = load(route);
      const response = await handler({ httpMethod: method, headers: { 'x-api-key': 'synthetic-known-key', authorization: 'Bearer synthetic-token' }, queryStringParameters: { id: 'synthetic-candidate', token: 'synthetic-token' }, body: '{invalid-json', isBase64Encoded: true }, {});
      assert.equal(response.statusCode, 503);
      assert.equal(response.headers['Cache-Control'], 'no-store');
      const body = JSON.parse(response.body);
      assert.equal(body.success, false);
      assert.equal(body.code, 'CANDIDATE_SERVICES_UNAVAILABLE');
      assert.equal(body.contactId, undefined);
    });
  }
}
