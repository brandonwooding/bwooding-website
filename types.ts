export interface Project {
  id: string;
  title: string;
  date: string; // YYYY-MM or YYYY-MM-DD
  type: string; // Hackathon, Personal Project, Master's Project, ...
  context?: string; // e.g. the hackathon name
  contextUrl?: string; // makes the context a link
  partners?: string;
  body: string; // markdown
  media: string[]; // gallery, from the project folder
  asset: (src: string) => string;
}

export interface Post {
  id: string;
  title: string;
  date: string;
  href?: string; // substack link
  tags: string[];
  body: string; // markdown
  asset: (src: string) => string; // resolves ./image.png inside the post folder

}

export enum Page {
  Profile = 'profile',
  Blog = 'blog',
  Projects = 'projects'
}
