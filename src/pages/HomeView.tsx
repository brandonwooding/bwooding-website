import React from 'react';
import { FiAtSign, FiFileText, FiGithub, FiLinkedin } from 'react-icons/fi';
import { EMAIL } from '../layout/Layout';

const link = 'underline decoration-1';
const ext = { target: '_blank', rel: 'noopener noreferrer' };

const HomeView: React.FC = () => (
  <div className="max-w-[440px] italic">
    <h1 className="font-bold">hi, i’m brandon</h1>
    <div className="mt-5 space-y-[1.1em]">
      <p>i’m a postgrad student @ imperial college london studying artificial intelligence. my research has focused on nlp systems to support language learners.</p>
      <p>
        i think a lot about how ai is transforming society, how we can best leverage its capacity, and how we can ensure that its
        potential is harnessed for good. sometimes I <a className={link} href="#blog">blog</a> these thoughts.
      </p>
      <p>
        i used to design enterprise-scale data & ai solutions @ accenture, and have since worked on many other
        fun <a className={link} href="#projects">projects</a>. all focus on applied ai.
      </p>
    </div>
    <p className="mt-6 flex gap-4 not-italic [&_a]:p-1 [&_a]:-m-1 [&_a:hover]:opacity-60">
      <a href={`mailto:${EMAIL}`} aria-label="Email"><FiAtSign /></a>
      <a href="https://www.linkedin.com/in/brandonwooding" aria-label="LinkedIn" {...ext}><FiLinkedin /></a>
      <a href="https://www.github.com/brandonwooding" aria-label="GitHub" {...ext}><FiGithub /></a>
      <a href="/cv.pdf" aria-label="CV" {...ext}><FiFileText /></a>
    </p>
  </div>
);

export default HomeView;
