// The official logo. "light" is the version for dark backgrounds.
// Inside a link that already has a name, leave alt empty.
export function Logo({ light = true, alt = '', className = 'h-13' }) {
  return <img src={light ? '/brand/logo-light.svg' : '/brand/logo.svg'} alt={alt} width="455" height="198" className={`${className} w-auto max-w-none`} />;
}
