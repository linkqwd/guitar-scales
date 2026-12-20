import bluesA7 from './blues-a7.js';
import orionGp from './orion-main-riff-gp.js';
import orionTab from './orion-main-riff-tab.js';

export const lessonGroups = [
  {id: 'phrases', title: 'Фрази', description: 'Короткі фрази для соло під backing track: ритм, bands і паузи.', lessons: [bluesA7]},
  {id: 'riffs', title: 'Рифи', description: 'Рифи з пісень. Урок з Guitar Pro файлу грає оригінальні треки, урок з TAB показує ноти на грифі.', lessons: [orionGp, orionTab]},
];

export const lessons = lessonGroups.flatMap(group => group.lessons);
