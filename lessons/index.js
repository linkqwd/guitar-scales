import symphonyOfDestruction from './symphony-of-destruction.js';
import bluesA7 from './blues-a7.js';
import orionGp from './orion-main-riff-gp.js?v=full-score-1';
import orionTab from './orion-main-riff-tab.js';
import crazyTrainIntro from './crazy-train-intro.js';
import simpleManIntro from './simple-man-intro.js';
import nothingElseMattersIntro from './nothing-else-matters-intro.js';

const groups = [
  {id: 'phrases', title: 'Фрази', description: 'Короткі фрази для соло під backing track: ритм, bands і паузи.', lessons: [bluesA7]},
  {id: 'riffs', title: 'Рифи', description: 'Рифи з пісень: TAB, відтворення і ноти на грифі. Guitar Pro або TAB зі скриншота чи тексту.', lessons: [orionGp, orionTab, crazyTrainIntro, simpleManIntro, nothingElseMattersIntro, symphonyOfDestruction]},
];

// A GP lesson can supersede a text transcription without removing phrase support.
export const lessonRedirects = Object.fromEntries(groups.flatMap(group => group.lessons)
  .filter(lesson => lesson.kind === 'gp' && lesson.replaces)
  .map(lesson => [lesson.replaces, lesson.id]));
export const lessonGroups = groups.map(group => ({...group,
  lessons: group.lessons.filter(lesson => !Object.hasOwn(lessonRedirects, lesson.id)),
}));

export const lessons = lessonGroups.flatMap(group => group.lessons);
