export const SECTIONS = {
  software: { title: 'PLM Software', intro: 'Independent overviews of leading PLM platforms, with links to the official sources.' },
  teamcenter: { title: 'Siemens Teamcenter', intro: 'Technical topics for Teamcenter developers, administrators and consultants.' },
  technologies: { title: 'PLM Technologies', intro: 'The ideas and technologies shaping how products are engineered.' },
  modules: { title: 'PLM Modules', intro: 'The building blocks found in most PLM systems.' },
  careers: { title: 'PLM Careers', intro: 'Career paths, required skills and interview preparation for PLM roles.' },
  learning: { title: 'Learning & Tutorials', intro: 'Beginner-to-advanced tutorials, guides, interview questions and resources.' },
};
export const slugify = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const LINKS = [['/about','About Pradaxys'],['/about-plm','About PLM'],['/software','PLM Software'],['/teamcenter','Teamcenter'],['/technologies','Technologies'],['/modules','Modules'],['/careers','Careers'],['/learning','Learning'],['/blog','Blog'],['/contact','Contact']];
