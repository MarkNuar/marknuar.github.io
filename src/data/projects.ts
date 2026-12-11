import type { ImageMetadata } from 'astro';

import gRavity from '../assets/g-ravity.jpg';
import greedyGoblins from '../assets/greedy-goblins.jpg';
import hellsChicken from '../assets/hells-chicken.jpg';
import arkanoid from '../assets/arkanoid.jpg';

export type LinkKind = 'source' | 'video' | 'web';

export interface ProjectLink {
  label: string;
  url: string;
  kind: LinkKind;
}

export interface Project {
  title: string;
  description: string;
  image?: ImageMetadata;
  imageAlt?: string;
  tags?: string[];
  links: ProjectLink[];
}

// Add a new project by adding one entry to this array (order = display order).
export const projects: Project[] = [
  {
    title: 'G-Ravity',
    description:
      'Software based on procedural content generation for teaching the theory of universal gravitation.',
    image: gRavity,
    imageAlt: 'G-Ravity: procedurally generated planets',
    tags: ['Unity', 'Procedural generation'],
    links: [
      { label: 'Source code', url: 'https://github.com/MarkNuar/Unity_G-ravity', kind: 'source' },
      {
        label: 'Gameplays',
        url: 'https://youtube.com/playlist?list=PL1bT7e4oorYMuQiCv6lTGJrjyUJdeYIom',
        kind: 'video',
      },
    ],
  },
  {
    title: 'Greedy Goblins',
    description:
      'An online multiplayer game made with Unreal Engine, using client-server prediction and reconciliation.',
    image: greedyGoblins,
    imageAlt: 'Greedy Goblins gameplay screenshot',
    tags: ['Unreal Engine', 'Multiplayer'],
    links: [
      { label: 'Source code', url: 'https://github.com/MarkNuar/UE4_GreedyGoblins', kind: 'source' },
      { label: 'Trailer', url: 'https://youtu.be/t3vYdjqVHCY', kind: 'video' },
    ],
  },
  {
    title: "Hell's Chicken",
    description: 'A 2.5D platform game made with Unity, set in a hellish world.',
    image: hellsChicken,
    imageAlt: "Hell's Chicken gameplay screenshot",
    tags: ['Unity', '2.5D platformer'],
    links: [
      { label: 'Source code', url: 'https://github.com/MarkNuar/Unity_HellsChicken', kind: 'source' },
      { label: 'Trailer', url: 'https://youtu.be/7PXGnfp35ew', kind: 'video' },
    ],
  },
  {
    title: 'Arkanoid',
    description:
      'A recreation of the classic retro game, made with JavaScript and the GLSL shading language.',
    image: arkanoid,
    imageAlt: 'Arkanoid recreation screenshot',
    tags: ['JavaScript', 'WebGL', 'GLSL'],
    links: [
      { label: 'Source code', url: 'https://github.com/MarkNuar/WebGL_Arkanoid', kind: 'source' },
    ],
  },
];

export const contact = {
  email: 'marco.caruso98@gmail.com',
  github: 'https://github.com/MarkNuar',
  linkedin: 'https://www.linkedin.com/in/marco-giuseppe-caruso-ba2492122/',
};
