export type Location = 'Floor 3' | 'Floor 4' | 'Floor 5' | 'Stairs'

export interface Emulator {
  label: string
  url: string
}

export interface MuseumSystem {
  id: string
  title: string
  subtitle?: string
  tag?: string
  location: Location
  /** Position in the 3D map: x (east), y (height; floor 3 = 0, 4 = 4, 5 = 8), z (south). */
  pos: [number, number, number]
  paragraphs: string[]
  placeholder?: boolean
  emulators?: Emulator[]
}

export const FLOOR_HEIGHT = 4
export const floorY = (floor: 3 | 4 | 5) => (floor - 3) * FLOOR_HEIGHT

const PLACEHOLDER = ['Description coming soon.']

// Shared Sunlab / MaxBuilt text, used for several machines for now.
const SUNLAB: string[] = [
  'In 1988, as the Department moved from Kassar House to the CIT and left behind the CAUSE Lab, the Department considered several alternatives to Apollo workstations, including IBM, HP, Sun, Apple, DEC (Digital Equipment Corporation), and Next. Ultimately, the lab was filled with Sun SPARCstation Is, and thus the lab was named the Sunlab. In 1992, the workstations were replaced with the Sun SPARCstation 10s and flat-panel displays.',
  'In 2000, the Department began phasing out the Sun workstations in favor of MaxBuilts, machines built and maintained by the Department’s hardware technician, Max Salvas. Due to high costs of replacing traditional machines, building machines and running free software (Linux) meant MaxBuilts could be replaced much more often.',
  'The Sunlab served as a social hub of the Department, where students would oftentimes meet to work on homework and spend time, until the Pandemic, when many courses fully transitioned to assignments on students’ own computers. In 1983, Steve Jobs had come to Providence to present the new Macintosh to the Brown Computer Science Department. That and following models were insufficiently powerful for the Department’s needs, so the Department never populated its computer labs with Apple machines. 30 years on and following the Pandemic, most students ironically now use Apple computers for their work.',
]

// Stair stops sit on the central column. Column faces, going up: +z, +x, -z, -x, ...
const C = 0.85 // column half-width (0.7) + dot offset
const stair = (face: number, y: number, slide = 0): [number, number, number] => {
  switch (((face % 4) + 4) % 4) {
    case 0: return [slide, y, C]
    case 1: return [C, y, -slide]
    case 2: return [-slide, y, -C]
    default: return [-C, y, slide]
  }
}

/** In walkthrough order: floor 3, up the stairs, floor 4, stairs, floor 5, stairs. */
export const systems: MuseumSystem[] = [
  {
    id: 'logic-circuits',
    title: 'Educational Logic Circuits',
    tag: 'Starting Point: the Magnesium Flare',
    location: 'Floor 3',
    pos: [4.9, floorY(3), -1.2],
    paragraphs: PLACEHOLDER,
    placeholder: true,
  },
  {
    id: 'simale',
    title: 'SIMALE, 1975',
    subtitle: 'Super Integral Microprogrammable Arithmetic and Logic Expediter',
    location: 'Floor 3',
    pos: [0, floorY(3), 5.4],
    paragraphs: [
      'Built and designed by Harold “Hal” Webber and completed in September 1975. It had four 18-bit processors controlled in parallel by a single instruction stream. Its 38-nanosecond cycle time gave it an effective peak performance of 105 MIPS. It was used to support real-time multidimensional vector graphics, performing matrix rotations, translations, clipping, etc. SIMALE never had a hardware failure; it was taken down only to replace its light bulbs.',
      "SIMALE was part of BUGS, the Brown University Graphics System. BUGS' other major components were a pair of Digital Scientific Meta4 processors and a Vector General 3D vector-graphics display. The original BUGS configuration became operational in mid-1971. BUGS was in use until 1982; for most of that period it was the primary facility of the Brown Computer Graphics Group.",
      'SIMALE was refurbished for the museum in the spring of 2005 by Harold Webber. Hear more about SIMALE and BUGS on the audio guide.',
    ],
  },
  {
    id: 'pinball',
    title: 'Williams Laser Ball',
    subtitle: 'Pinball machine',
    location: 'Floor 3',
    pos: [1.7, floorY(3), 5.2],
    paragraphs: PLACEHOLDER,
    placeholder: true,
  },
  {
    id: 'symbolics',
    title: 'Symbolics 3640',
    subtitle: 'Workstation',
    location: 'Floor 3',
    pos: [3.3, floorY(3), 5.2],
    paragraphs: PLACEHOLDER,
    placeholder: true,
  },
  {
    id: 'nancy',
    title: 'Nancy, 1979',
    subtitle: 'DEC VAX-11/780, Serial Number 283',
    location: 'Floor 3',
    pos: [-4.4, floorY(3), 0.8],
    paragraphs: [
      "The department's first general-purpose computer and the first VAX sold in Rhode Island. It was ordered in the spring of 1978 and was installed on January 8, 1979, in a borrowed room in Prince Engineering Laboratory. It was moved to the basement of Kassar House in May 1979 during the building’s renovation for the recently formed Computer Science Department, requiring cutting a hole in the building's foundation to install Nancy. It stayed there, though it was repositioned three times during construction of Gould Laboratory, until it was taken out of service at 10:27 a.m. on June 17, 1988. It was the department's only time-sharing machine until it was joined by Sluggo (another VAX-11/780) on October 6, 1982. Nancy was used for both research and departmental administration throughout its life, and was used as an instructional machine in 1980 and 1981. Though it initially ran the VMS operating system, UNIX was installed in June 1979.",
      "Nancy's initial configuration included 256 kilobytes of primary storage and a single 67-megabyte disk drive. When it was taken out of service, it had 10 megabytes of primary storage and almost two gigabytes of disk storage. The 780 was the first of DEC's VAX series of computers. It has a major clock cycle of 200 nanoseconds, an effective speed of one MIPS (the 780 became the standard for measuring computer speed), an 8-kilobyte memory cache, and a 128-entry translation cache.",
      'Prior to October 1982, Nancy was simply known as "the VAX." Then a second VAX arrived, and it became necessary to give them names to distinguish them. "Nancy" and "Sluggo" were chosen, partly because the Providence Journal had just introduced the comic strip "Nancy" to the displeasure of many. That comic strip was later replaced with "Shoe," and our third VAX, a 750, was named Skyler, after a character from that strip. Fritzi, the Sun-1, was named after Nancy\'s aunt.',
      'Hear more about Nancy on the audio guide.',
    ],
    emulators: [{ label: 'VAX emulator', url: 'https://zachmahan64.github.io/vax/' }],
  },
  {
    id: 'godzilla',
    title: 'Godzilla',
    subtitle: 'Sun Ultra Enterprise 400',
    location: 'Floor 3',
    pos: [-5.2, floorY(3), 2.0],
    paragraphs: PLACEHOLDER,
    placeholder: true,
  },
  {
    id: 'maxbuilt',
    title: 'Max Built PC',
    location: 'Floor 3',
    pos: [-6.1, floorY(3), 2.0],
    paragraphs: SUNLAB,
    emulators: [{ label: 'v86 (x86 PC running Damn Small Linux)', url: 'https://copy.sh/v86/?profile=dsl' }],
  },
  {
    id: 'munin',
    title: 'Munin',
    subtitle: 'Sun Workstation',
    location: 'Floor 3',
    pos: [-1.1, floorY(3), 2.7],
    paragraphs: PLACEHOLDER,
    placeholder: true,
  },
  {
    id: 'ramtek',
    title: 'The Ramtek, 1979',
    subtitle: 'Ramtek RM9400 Graphics Display Unit',
    location: 'Stairs',
    pos: stair(0, 0.7),
    paragraphs: [
      'The department\'s first raster graphics device, acquired in December 1979. It was originally connected to Nancy (the Department’s original VAX-11/780) and later to Sluggo (another VAX-11/780). It replaced BUGS (Brown University Graphics System, a long-standing project led by Professor Andy van Dam beginning in 1971 at 180 George Street) as the primary research facility of the Brown Computer Graphics Group and was last used in late 1986. Notable software projects using this machine included the Interactive Graphical Documents project, BRUWIN (the Brown University Window Manager), and the 4D animation project.',
      'The Ramtek has a resolution of 1280 x 1024 in eight planes. It had an 8-in, 24-out color-lookup table and used a Summagraphics data tablet. It required 1.45 microseconds to draw each pixel, and thus took 2 seconds to draw a screen-sized filled rectangle.',
    ],
  },
  {
    id: 'sun-3-60',
    title: 'Sun 3/60',
    subtitle: 'Sun Workstation',
    location: 'Stairs',
    pos: stair(1, 1.9),
    paragraphs: PLACEHOLDER,
    placeholder: true,
  },
  {
    id: 'mac-plus',
    title: 'Macintosh Plus',
    location: 'Stairs',
    pos: stair(2, 3.1),
    paragraphs: PLACEHOLDER,
    placeholder: true,
    emulators: [{ label: 'Infinite Mac (System 3.0, Mac Plus era)', url: 'https://infinitemac.org/1986/System%203.0' }],
  },
  {
    id: 'sgi',
    title: 'Silicon Graphics Station',
    location: 'Floor 4',
    pos: [-3.2, floorY(4), 0.3],
    paragraphs: PLACEHOLDER,
    placeholder: true,
  },
  {
    id: 'fritzi',
    title: 'Fritzi',
    subtitle: 'Sun-1 Workstation',
    location: 'Stairs',
    pos: stair(3, 4.5),
    paragraphs: PLACEHOLDER,
    placeholder: true,
  },
  {
    id: 'node-c',
    title: 'Node C, 1981',
    subtitle: 'Apollo DN400, Serial Number C',
    location: 'Stairs',
    pos: stair(0, 5.8, -0.35),
    paragraphs: [
      "The fifth machine to be delivered to any Apollo customer, this workstation was installed in Kassar House in March 1981. It and Node 11 (Apollo's sixth machine) were the department's first two workstations. They were originally used to prototype and test instructional software and to do research in animating algorithms. This work was instrumental in the early growth of the department and helped to obtain a $3 million National Science Foundation grant for experimental CS research, awarded in May 1982. This project was known as the Comprehensive Assistance to Undergraduate Science Education (CAUSE), and so the lab was called the CAUSE Lab (Foxboro Auditorium). Node C was last used in May 1988.",
      "A total of 17 DN400 workstations were acquired, each costing tens of thousands of dollars, and most were placed in the Foxboro Auditorium by the beginning of the fall semester of 1982, where they were used in what was then the world's most advanced classroom for teaching computer science, the CAUSE Lab.",
      'The DN400 was built using dual 8-megahertz Motorola MC68000 microprocessors (the second processor was used to get around a design bug in the 68000 that prevented easy implementation of virtual memory). Because of its use of wait states for memory access, it had an effective speed of 5 megahertz. It had 512 kilobytes of primary storage, 128 kilobytes of display memory, and a 33-megabyte disk. It was the first commercially successful workstation and employed the first commercially available transparently distributed file system. At Brown, the DN400s were augmented with Summagraphics data tablets as pointer devices.',
    ],
  },
  {
    id: 'node-87c',
    title: 'Node 87C, 1983',
    subtitle: 'Apollo DN300',
    location: 'Stairs',
    pos: stair(0, 5.8, 0.35),
    paragraphs: [
      "The department acquired 60 of these machines, the second generation of Apollo workstations, for instruction and 15 for research. The instructional machines (of which this is one) arrived during the first two weeks of the 1983 fall semester; the research machines arrived over the course of the year starting in July 1983. The instructional machines replaced the DN400 workstations in the Foxboro Auditorium in Kassar House, and supported most of the department's instructional programming until May 1988 when the Computer Science Department moved to the CIT. These workstations were the base for BALSA (the Brown Algorithm Simulator and Animator). Node 87C was the instructor's demonstration machine and was located in the front of the auditorium, on the stage.",
      'The DN300 was built around an 8-megahertz Motorola MC68010 microprocessor (later versions used the 10-megahertz chip) and had 1.5 megabytes of primary storage. The instructional machines were diskless and were served by 16 file servers; the research machines had 33-megabyte disk drives.',
    ],
  },
  {
    id: 'gort',
    title: 'Gort, 1992',
    subtitle: 'Robot',
    location: 'Stairs',
    pos: stair(1, 7.0),
    paragraphs: [
      'Gort, one of several robots used in robot-navigation research during the 1990s, is named after the robot in the 1951 science fiction epic, "The Day the Earth Stood Still." The basic mobile platform is a Real World Interface B21 holomic (turn-in-place) four-wheel Synchro-drive base capable of carrying a 200-lb payload and supplying 1500 watt-hours of independent battery power for on-board computation and sensing. The sensor package includes a ring of sonars and near-infrared proximity sensors and a Sensus 500 laser ranging system manufactured by Nomadics Technologies.',
      'While in use, it was not uncommon to see Gort pass by while in the CIT. Hear more about Gort on the audio guide.',
    ],
  },
  {
    id: 'evans-sutherland',
    title: 'Evans & Sutherland PS 300',
    location: 'Floor 5',
    pos: [-3.0, floorY(5), 0.8],
    paragraphs: PLACEHOLDER,
    placeholder: true,
  },
  {
    id: 'ibm-pc',
    title: 'IBM PC',
    location: 'Floor 5',
    pos: [-3.0, floorY(5), -0.7],
    paragraphs: PLACEHOLDER,
    placeholder: true,
    emulators: [{ label: 'PCjs IBM PC 5150', url: 'https://www.pcjs.org/machines/pcx86/ibm/5150/' }],
  },
  {
    id: 'sun-ultra-10',
    title: 'Sun Ultra 10',
    location: 'Stairs',
    pos: stair(2, 8.6),
    paragraphs: SUNLAB,
  },
  {
    id: 'vt100',
    title: 'VT100',
    location: 'Stairs',
    pos: stair(3, 9.7),
    paragraphs: PLACEHOLDER,
    placeholder: true,
    emulators: [{ label: 'PCjs VT100', url: 'https://www.pcjs.org/machines/dec/vt100/' }],
  },
]

export const byId = new Map(systems.map((s) => [s.id, s]))

/** Human-readable location; stair stops say which floors they sit between. */
export function locationLabel(s: MuseumSystem): string {
  if (s.location !== 'Stairs') return s.location
  const y = s.pos[1]
  if (y < FLOOR_HEIGHT) return 'Stairs, floors 3–4'
  if (y < 2 * FLOOR_HEIGHT) return 'Stairs, floors 4–5'
  return 'Stairs, floor 5'
}
