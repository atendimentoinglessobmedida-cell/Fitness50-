import {test, expect} from '@playwright/test';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const tags = ['wcag2a','wcag2aa','wcag21aa'];

async function audit(page, selector) {
  return page.evaluate(async ({selector,tags}) => {
    const result = await window.axe.run(selector,{runOnly:tags});
    return result.violations.map(({id,nodes})=>({id,targets:nodes.map(node=>node.target)}));
  }, {selector,tags});
}

for (const width of [360, 390, 768]) {
  test(`registra uma série e preserva o histórico a ${width} px`, async ({page}, info) => {
    await page.setViewportSize({width,height:900});
    await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));
    await page.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:4862/')
      ? route.continue() : route.abort());
    await page.addInitScript(() => {
      const date = '2026-01-05';
      if (localStorage.getItem('fitness50-v1')) return;
      localStorage.setItem('fitness50-v1',JSON.stringify({
        weeks:{[date]:{0:{savedAt:date+'T12:00:00Z',done0:true,load0:'18 kg'}}},
        weekPlans:{[date]:[[['Remada fictícia','3 × 10','18 kg']],[],[],[],[],[],[]]},
      }));
    });
    await page.goto('/');
    await page.addScriptTag({path:axePath});
    expect(await audit(page,'.beta-hero')).toEqual([]);
    await page.screenshot({path:info.outputPath('inicio.png')});
    await page.locator('.beta-start').press('Enter');
    await page.locator('[data-focus-start]').press('Enter');
    const exercise = page.locator('.workout-exercise:visible');
    await expect(exercise).toHaveCount(1);
    await expect(page.locator('[data-focus-exit]')).toBeFocused();
    const register = exercise.locator('[data-product-set]');
    await register.press('Enter');
    await expect(register).toContainText('1 de');
    await expect(page.locator('[data-focus-timer]')).toContainText('Descanso');
    expect(await audit(page,'#content.focused-workout')).toEqual([]);
    await page.screenshot({path:info.outputPath('treino.png')});
    await page.locator('[data-focus-exit]').press('Escape');
    await expect(page.locator('[data-focus-start]')).toBeFocused();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('fitness50-v1')).weeks['2026-01-05'][0].load0)).toBe('18 kg');
  });
}
