import { certSvg, svgUrl } from './certArt'

export function Sample() {
  const art = certSvg({ name: 'Your Name', wpm: 35, accuracy: 96, date: 'DD-MM-YYYY', id: 'KM-SAMPLE', mark: 'SAMPLE ONLY, NOT A VALID CERTIFICATE' })
  return <img className="w-full shadow-xl" src={svgUrl(art)} alt="Sample KeyMetric certificate of achievement" />
}