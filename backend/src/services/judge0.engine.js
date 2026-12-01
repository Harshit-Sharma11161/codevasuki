import axios from 'axios';

const LANGUAGE_IDS = Object.freeze({ cpp: 54, java: 62, python: 71 });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const clean = value => String(value ?? '').replace(/\r/g, '').trim();

function config() {
  const baseURL = process.env.JUDGE0_BASE_URL;
  if (!baseURL) throw new Error('JUDGE0_BASE_URL is not configured');
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.JUDGE0_API_KEY) headers['X-RapidAPI-Key'] = process.env.JUDGE0_API_KEY;
  if (process.env.JUDGE0_API_HOST) headers['X-RapidAPI-Host'] = process.env.JUDGE0_API_HOST;
  return { baseURL: baseURL.replace(/\/$/, ''), headers };
}

export async function executeTestCase({ sourceCode, language, stdin, expectedOutput, timeLimitMs = 2000, memoryLimitKb = 256000 }) {
  if (!Object.hasOwn(LANGUAGE_IDS, language)) throw new Error('Unsupported language. Use cpp, java or python.');
  if (typeof sourceCode !== 'string' || !sourceCode.trim()) throw new Error('sourceCode is required');
  const { baseURL, headers } = config();
  const client = axios.create({ baseURL, headers, timeout: Number(process.env.JUDGE0_HTTP_TIMEOUT_MS || 15000) });
  const { data: created } = await client.post('/submissions?base64_encoded=false&wait=false', {
    source_code: sourceCode, language_id: LANGUAGE_IDS[language], stdin: stdin ?? '',
    expected_output: expectedOutput ?? '', cpu_time_limit: Math.max(0.1, timeLimitMs / 1000),
    memory_limit: memoryLimitKb
  });
  if (!created?.token) throw new Error('Judge0 did not return a submission token');
  const deadline = Date.now() + Number(process.env.JUDGE0_POLL_TIMEOUT_MS || 45000);
  let result;
  do {
    await sleep(Number(process.env.JUDGE0_POLL_INTERVAL_MS || 1000));
    ({ data: result } = await client.get(`/submissions/${encodeURIComponent(created.token)}?base64_encoded=false`));
    const statusId = result?.status?.id;
    if (statusId && statusId > 2) return normalizeResult(result, expectedOutput);
  } while (Date.now() < deadline);
  return { verdict: 'Judging Timeout', status: 'timeout', token: created.token, stdout: '', stderr: 'Judge0 polling timed out', compileOutput: '' };
}

function normalizeResult(result, expectedOutput) {
  const statusId = result.status?.id;
  let verdict = result.status?.description || 'Unknown';
  if (statusId === 3 && clean(result.stdout) !== clean(expectedOutput)) verdict = 'Wrong Answer';
  return {
    verdict, status: statusId === 3 && verdict === 'Accepted' ? 'accepted' : 'completed',
    token: result.token, stdout: result.stdout ?? '', stderr: result.stderr ?? '',
    compileOutput: result.compile_output ?? '', time: result.time == null ? null : Number(result.time),
    memory: result.memory ?? null, statusId
  };
}

export async function evaluateAgainstProblem({ sourceCode, language, problem }) {
  const tests = [...(problem.sampleTests || []), ...(problem.hiddenTests || [])];
  if (!tests.length) throw new Error('Problem has no configured test cases');
  let passedTests = 0, lastResult = null, verdict = 'Accepted';
  for (const test of tests) {
    lastResult = await executeTestCase({ sourceCode, language, stdin: test.input, expectedOutput: test.output, timeLimitMs: problem.timeLimitMs, memoryLimitKb: problem.memoryLimitKb });
    if (lastResult.verdict !== 'Accepted') { verdict = lastResult.verdict; break; }
    passedTests++;
  }
  return { verdict: passedTests === tests.length ? 'Accepted' : verdict, passedTests, totalTests: tests.length, executionTimeMs: lastResult?.time == null ? null : Math.round(lastResult.time * 1000), memoryKb: lastResult?.memory ?? null, stdout: lastResult?.stdout ?? '', stderr: lastResult?.stderr ?? '', compileOutput: lastResult?.compileOutput ?? '', judgeToken: lastResult?.token };
}
