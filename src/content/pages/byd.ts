// Case 03 (BYD, 3D) copy — ships with the home page's lower chunk.
import { useT } from '../i18n'

// start time (s) of each step in /assets/byd/byd-assembly.mp4
export const STEP_TIMES = [0, 2, 4, 5, 6.75, 7.75, 8.5, 9.5, 10.5, 11.75, 12.75, 13.25, 14, 14.5]
export const XRAY_AT = 14.75
export const EV_AT = 18.7
export const ASSEMBLY_END = 21.3

const en = {
  index: 'Case 03 / 03',
  meta: '3D · Blender · Cycles',
  title: 'BYD Song Plus',
  lead: 'I built a car in Blender part by part and shot a 43-second film: assembly, a battery x-ray, a rainy highway. Below, every frame is a real Cycles render — scroll to turn the car and take it apart.',
  facts: [
    ['Role', '3D, animation, editing'],
    ['Tools', 'Blender 5.3 · Cycles · Python'],
    ['Film', '43 s · 1080×1920 · 24 fps'],
    ['On this site', '156 rendered frames · scroll']
  ] as [string, string][],
  assemblyLabel: 'Assembly line · scroll to build',
  sheetTitle: 'Build sheet',
  steps: ['Blade battery', 'Engine 1.5', 'Hybrid unit', 'Suspension', 'Brakes', 'Tank & exhaust', 'Body', 'Paint', 'Interior', 'Glass & doors', 'Hood & trunk', 'Lights & bumpers', 'Wheels', 'Done'],
  installed: 'fitted',
  xray: 'X-ray · Blade battery',
  ev: 'Electric only · EV',
  scrollHint: ['Keep scrolling —', 'the car builds itself'],
  garageKicker: 'Garage · live 3D',
  garageTitle: 'Now the camera is yours.',
  garageText: 'Not a video: the real model, lit and shot live in your browser. A virtual director cuts between shots — grab the car to take over.',
  loading: 'Loading model',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  watch: 'Watch with sound',
  live: 'Live',
  shot: 'Shot',
  free: 'Your camera',
  next: 'Next shot',
  dragHint: 'Drag to take the camera',
  shots: [
    ['Front', 'Studio. Lights. Low angle.'],
    ['Roll-by', 'One long line of light along the side.'],
    ['Headlight', 'The first thing to wake up.'],
    ['Rear', 'Tail lights in the dark.'],
    ['Wheel', 'Close enough to read the rim.'],
    ['Crane', 'From above: the roof line.']
  ] as [string, string][],
  reveal: ['Light 1', 'Light 2', 'Light 3', 'Key light', 'Light sweep', 'Headlights', ''],
  paint: 'Paint',
  colors: [
    ['#0b0c0e', 'Obsidian'],
    ['#ECE8DF', 'Paper'],
    ['#FF4F1F', 'Signal'],
    ['#9fb3c2', 'Ice'],
    ['#1d3557', 'Indigo'],
    ['#4b5340', 'Olive']
  ] as [string, string][],
  xrayBtn: 'X-ray',
  explode: 'Take apart',
  assemble: 'Assemble',
  battery: 'Blade battery',
  variantsLabel: 'Pick a cut',
  variants: ['Blueprint → film', 'Lens', 'Trailer', 'Before / after', 'Assembly line'],
  bp: {
    steps: [
      ['Blueprint', 'Every car starts as lines.'],
      ['Mesh', '179 890 triangles — the skeleton of the shape.'],
      ['Clay', 'Pure form, no paint: proportions and surfaces.'],
      ['Light & material', 'Paint, chrome and glass, rendered in Cycles.'],
      ['Night', 'Same frame, lights off. The car lights itself.'],
      ['Film', 'And then it drives off — into the film.']
    ] as [string, string][],
    hint: 'Scroll — the car is built in front of you'
  },
  lens: {
    hint: 'Move the lens over the car to see under the paint',
    hintTouch: 'Drag across the car to see under the paint',
    layers: [
      ['xray', 'X-ray'],
      ['wire', 'Mesh'],
      ['clay', 'Clay'],
      ['lines', 'Blueprint']
    ] as [string, string][]
  },
  trailer: {
    chapters: [
      [0, 'Assembly'],
      [14.75, 'X-ray'],
      [18.7, 'Electric'],
      [21.4, 'Highway'],
      [27.9, 'Tunnel'],
      [33.5, 'Autopilot view'],
      [35.3, 'Rain'],
      [41.7, 'Finale']
    ] as [number, string][],
    sound: 'Sound on',
    muted: 'Watch with sound'
  },
  ba: {
    pairs: [
      ['Day', 'Night'],
      ['Clay', 'Final'],
      ['Mesh', 'Final']
    ] as [string, string][],
    hint: 'Drag the line'
  },
  spin: {
    beats: [
      ['Blender · Cycles', 'BYD\nSong Plus', 'Scroll — the car turns a full 360°.'],
      ['The model', '179 890\npolygons', 'Every headlight, grille slat and wheel spoke is real geometry, not a texture.'],
      ['Light', 'A five-lamp\nstudio', 'The car turns under fixed lights, so reflections slide across the paint — like a real shoot.'],
      ['Render', '96 frames\nper turn', 'Each frame is a Cycles render. There is no 3D in your browser, so it stays smooth even on a cheap phone.'],
      ['Exploded view', 'Layer\nby layer', 'Wheels, cabin, body and glass separate like an assembly drawing.'],
      ['Next', '43 seconds\nof film', 'Assembly, battery x-ray, highway, tunnel and rain — the film is right below.']
    ] as [string, string, string][],
    apart: 'Apart',
    engine: 'Blender 5.3 · Cycles · 156 frames',
    hint: 'Scroll'
  },
  noWebgl: 'Your browser can’t show 3D here — here is a still from the film.',
  filmBtn: '▶ Watch the film with sound',
  filmMeta: '43 s · assembly, x-ray, rain, tunnel',
  close: 'Close',
  credit: 'Model: “2024 BYD Seal U DM-i” by Ddiaz Design (Sketchfab), CC BY-NC-SA 4.0 — used with the author’s permission. Animation, render and editing: shmqwertt.'
}

const ru: typeof en = {
  ...en,
  index: 'Кейс 03 / 03',
  lead: 'Собрал машину в Blender деталь за деталью и снял 43-секундный ролик: сборка, рентген батареи, дождливая трасса. Ниже каждый кадр — настоящий рендер Cycles: листайте, чтобы повернуть машину и разобрать её.',
  facts: [
    ['Роль', '3D, анимация, монтаж'],
    ['Инструменты', 'Blender 5.3 · Cycles · Python'],
    ['Ролик', '43 с · 1080×1920 · 24 к/с'],
    ['На сайте', '156 кадров рендера · прокрутка']
  ],
  assemblyLabel: 'Сборочный цех · листайте, чтобы собрать',
  sheetTitle: 'Ведомость сборки',
  steps: ['Батарея Blade', 'Двигатель 1.5', 'Гибридный блок', 'Подвеска', 'Тормоза', 'Бак и выхлоп', 'Кузов', 'Покраска', 'Салон', 'Стёкла и двери', 'Капот и багажник', 'Фары и бамперы', 'Колёса', 'Готово'],
  installed: 'установлено',
  xray: 'Рентген · батарея Blade',
  ev: 'Только ток · EV',
  scrollHint: ['Листайте дальше —', 'машина соберётся сама'],
  garageKicker: 'Гараж · живое 3D',
  garageTitle: 'Теперь камера ваша.',
  garageText: 'Это не видео: настоящая модель, которую свет и камера снимают прямо в вашем браузере. Виртуальный режиссёр сам меняет кадры — схватите машину, чтобы взять камеру.',
  loading: 'Загружаю модель',
  soundOn: 'Звук вкл',
  soundOff: 'Звук выкл',
  watch: 'Смотреть со звуком',
  live: 'Эфир',
  shot: 'Кадр',
  free: 'Ваша камера',
  next: 'Следующий кадр',
  dragHint: 'Потяните, чтобы взять камеру',
  shots: [
    ['Анфас', 'Студия. Свет. Низкий ракурс.'],
    ['Проезд', 'Одна длинная линия света вдоль борта.'],
    ['Фара', 'То, что просыпается первым.'],
    ['Корма', 'Стоп-сигналы в темноте.'],
    ['Колесо', 'Так близко, что видно каждую спицу.'],
    ['Кран', 'Сверху: линия крыши.']
  ],
  reveal: ['Свет 1', 'Свет 2', 'Свет 3', 'Ключевой свет', 'Проход света', 'Фары', ''],
  paint: 'Цвет',
  colors: [
    ['#0b0c0e', 'Обсидиан'],
    ['#ECE8DF', 'Бумага'],
    ['#FF4F1F', 'Сигнал'],
    ['#9fb3c2', 'Лёд'],
    ['#1d3557', 'Индиго'],
    ['#4b5340', 'Олива']
  ],
  xrayBtn: 'Рентген',
  explode: 'Разобрать',
  assemble: 'Собрать',
  battery: 'Батарея Blade',
  variantsLabel: 'Выберите подачу',
  variants: ['Чертёж → кино', 'Лупа', 'Трейлер', 'До / после', 'Сборочный цех'],
  bp: {
    steps: [
      ['Чертёж', 'Любая машина начинается с линий.'],
      ['Сетка', '179 890 треугольников — скелет формы.'],
      ['Глина', 'Чистая форма без краски: пропорции и поверхности.'],
      ['Свет и материал', 'Лак, хром и стекло — рендер в Cycles.'],
      ['Ночь', 'Тот же кадр, свет выключен. Машина светит сама.'],
      ['Кино', 'А потом она уезжает — прямо в ролик.']
    ],
    hint: 'Листайте — машина рождается у вас на глазах'
  },
  lens: {
    hint: 'Наведите лупу на машину — увидите, что под краской',
    hintTouch: 'Ведите пальцем по машине — увидите, что под краской',
    layers: [
      ['xray', 'Рентген'],
      ['wire', 'Сетка'],
      ['clay', 'Глина'],
      ['lines', 'Чертёж']
    ]
  },
  trailer: {
    chapters: [
      [0, 'Сборка'],
      [14.75, 'Рентген'],
      [18.7, 'Электро'],
      [21.4, 'Трасса'],
      [27.9, 'Тоннель'],
      [33.5, 'Глазами автопилота'],
      [35.3, 'Дождь'],
      [41.7, 'Финал']
    ],
    sound: 'Звук вкл',
    muted: 'Смотреть со звуком'
  },
  ba: {
    pairs: [
      ['День', 'Ночь'],
      ['Глина', 'Финал'],
      ['Сетка', 'Финал']
    ],
    hint: 'Потяните линию'
  },
  spin: {
    beats: [
      ['Blender · Cycles', 'BYD\nSong Plus', 'Листайте — машина повернётся на 360°.'],
      ['Модель', '179 890\nполигонов', 'Каждая фара, планка решётки и спица колеса — настоящая геометрия, а не картинка.'],
      ['Свет', 'Студия\nиз пяти ламп', 'Машина вращается под неподвижным светом, и отражения скользят по лаку — как на настоящей съёмке.'],
      ['Рендер', '96 кадров\nна оборот', 'Каждый кадр отрендерен в Cycles. В браузере нет 3D — поэтому всё плавно даже на слабом телефоне.'],
      ['Разбор', 'Слой\nза слоем', 'Колёса, салон, кузов и стёкла расходятся, как на сборочной схеме.'],
      ['Дальше', '43 секунды\nкино', 'Сборка, рентген батареи, трасса, тоннель и дождь — ролик ниже.']
    ],
    apart: 'Разбор',
    engine: 'Blender 5.3 · Cycles · 156 кадров',
    hint: 'Листайте'
  },
  noWebgl: 'Ваш браузер не может показать здесь 3D — вот кадр из ролика.',
  filmBtn: '▶ Смотреть ролик со звуком',
  filmMeta: '43 с · сборка, рентген, дождь, тоннель',
  close: 'Закрыть',
  credit: 'Модель: «2024 BYD Seal U DM-i», автор Ddiaz Design (Sketchfab), CC BY-NC-SA 4.0 — используется с разрешения автора. Анимация, рендер и монтаж: shmqwertt.'
}

export const useBydText = () => (useT().lang === 'ru' ? ru : en)

export const texts = { en, ru }
