const c=n=>`rgb(var(--${n}) / <alpha-value>)`;
module.exports={darkMode:'class',content:['./app/**/*.{js,jsx}','./components/**/*.{js,jsx}'],
theme:{extend:{colors:{bg:c('bg'),sf:c('sf'),ink:c('ink'),mu:c('mu'),pl:c('pl'),rd:c('rd'),gd:c('gd'),ln:c('ln')},fontFamily:{display:['Georgia','"Times New Roman"','serif']}}},plugins:[]};
