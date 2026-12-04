import { readFile } from 'node:fs/promises';
import type { TechEntry } from '@techinator/shared';
import { generateQuestions, simulateDataset } from '../web/src/engine/index.ts';

const entries = JSON.parse(await readFile(new URL('../data/entries.json', import.meta.url), 'utf8')) as TechEntry[];
const truthful = simulateDataset(entries, { seed: 'techinator-acceptance' });
const noisy = simulateDataset(entries, { seed: 'techinator-noisy', noise: 0.1 });
const questionCount = generateQuestions(entries).length;

console.log(`Dataset entries: ${entries.length}`);
console.log(`Generated questions: ${questionCount}`);
console.log(`Truthful: ${truthful.correct}/${truthful.total} (${(truthful.accuracy * 100).toFixed(1)}%), average ${truthful.averageQuestions.toFixed(1)} questions`);
console.log(`10% noise: ${noisy.correct}/${noisy.total} (${(noisy.accuracy * 100).toFixed(1)}%), average ${noisy.averageQuestions.toFixed(1)} questions`);

const failures: string[] = [];
if (entries.length < 300) failures.push('fewer than 300 dataset entries');
if (questionCount < 80) failures.push('fewer than 80 generated questions');
if (truthful.accuracy < 0.9) failures.push('truthful accuracy below 90%');
if (truthful.maxQuestions > 20) failures.push('truthful simulation exceeded 20 questions');
if (noisy.results.length !== entries.length || noisy.maxQuestions > 20) failures.push('noisy simulation did not cover the dataset within 20 questions');

if (failures.length) {
  console.error(`Engine acceptance failed: ${failures.join('; ')}.`);
  process.exitCode = 1;
} else {
  console.log('Engine acceptance passed.');
}
