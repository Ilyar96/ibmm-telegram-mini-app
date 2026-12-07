import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);

const run = (bin, args) =>
	spawn(process.execPath, [require.resolve(bin), ...args], {stdio: 'inherit'});

const next = run('next/dist/bin/next', ['dev', ...process.argv.slice(2)]);
const checker = run('typescript/bin/tsc', [
	'--noEmit',
	'--watch',
	'--preserveWatchOutput',
	'--pretty',
	'false',
]);

let stopping = false;
const stop = () => {
	stopping = true;
	next.kill();
	checker.kill();
};

checker.on('error', error => {
	console.error(`[TypeScript] ${error.message}`);
});
checker.on('exit', (code, signal) => {
	if (!stopping) {
		console.error(
			`[TypeScript] Проверка остановилась (code: ${code}, signal: ${signal}).`,
		);
	}
});
next.on('exit', code => {
	stop();
	process.exitCode = code ?? 0;
});

process.once('SIGINT', stop);
process.once('SIGTERM', stop);
process.once('exit', stop);
