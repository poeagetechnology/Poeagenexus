import { Seo } from '../seo/Seo.jsx';
import { FaqSection } from '../components/FaqSection.jsx';
import { GlobalNetwork } from '../sections/GlobalNetwork.jsx';
import { CoreServices } from '../sections/home/CoreServices.jsx';
import { FinalCta } from '../sections/home/FinalCta.jsx';
import { Hero } from '../sections/home/Hero.jsx';
import { HrOutsourcing } from '../sections/home/HrOutsourcing.jsx';
import { Industries } from '../sections/home/Industries.jsx';
import { Insights } from '../sections/home/Insights.jsx';
import { Intro } from '../sections/home/Intro.jsx';
import { Process } from '../sections/home/Process.jsx';
import { Technology } from '../sections/home/Technology.jsx';
import { TwoPaths } from '../sections/home/TwoPaths.jsx';
import { Why } from '../sections/home/Why.jsx';

export function Component() {
  return (
    <>
      <Seo path="/" title="Poeage Nexus | IT Recruitment Company in India & HR Outsourcing"
        description="Poeage Nexus is an IT recruitment company in India offering IT staffing, recruitment process outsourcing, global talent acquisition and HR outsourcing." />
      <Hero />
      <Intro />
      <CoreServices />
      <Technology />
      <HrOutsourcing />
      <Industries />
      <Process />
      <GlobalNetwork />
      <Why />
      <TwoPaths />
      <Insights />
      <FaqSection ids={['what-does-poeage-nexus-do', 'what-is-it-recruitment', 'how-staffing-works', 'what-is-hro', 'what-is-rpo', 'candidates-apply']} />
      <FinalCta />
    </>
  );
}
