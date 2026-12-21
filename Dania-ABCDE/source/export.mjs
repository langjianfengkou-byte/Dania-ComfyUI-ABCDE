// Recreate the ten static API examples from the packaged A–E recipes.
// Only writes into a new directory explicitly supplied on the command line.
import { buildAdultOrdinaryStyle } from './adult-ordinary-style.mjs'
import fs from 'node:fs'
import path from 'node:path'
if (!process.argv[2]) throw new Error('Usage: node source/export.mjs NEW_DIRECTORY')
const dir = path.resolve(process.argv[2])
fs.mkdirSync(dir)
const prompt = 'Standing beside a sunlit library window, holding a closed green book with both hands, wearing a long ivory coat over a high-necked blue dress, gentle afternoon light, medium shot'
const styles = ['aesthetic','base','wuwa-3d','soft-cg','anime-cutscene']
for (const [i,style] of styles.entries()) {
  for (const [j,form] of ['白','黑'].entries()) {
    const name = 'ABCDE'[i]+'-'+(j?'Black':'White')
    const {wf} = buildAdultOrdinaryStyle({prompt, form, style, subject:'clothed', seed:123456+10*i+j, outputPrefix:'Dania/'+name})
    fs.writeFileSync(path.join(dir,name+'.json'), JSON.stringify(wf,null,2)+'\n', {flag:'wx'})
  }
}

