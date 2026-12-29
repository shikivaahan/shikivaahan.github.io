import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { bandShare, envelope, evolve, project, wave } from '../app/heat/modes.ts';

const file = name => readFileSync(new URL(`../public/heat/${name}`, import.meta.url), 'utf8');
const samples = JSON.parse(file('samples.json'))[40];
const audit = file('projections.csv').trim().split(/\r?\n/).slice(1);

test('sine gain agrees with a direct stencil on every mode', () => {
  assert.equal(wave(20, .5).gain, 0);
  for (const ratio of [.4, .5, .625]) {
    let growing = 0;
    for (let k = 1; k < 40; k++) {
      const { gain, nodes } = wave(k, ratio);
      const stepped = evolve(nodes, 1, ratio, 1);
      if (Math.abs(gain) > 1) growing++;
      for (let i = 0; i <= 40; i++) assert.ok(Math.abs(stepped[i] - gain*nodes[i]) < 2e-14);
    }
    assert.equal(growing, ratio === .625 ? 11 : 0);
  }
});

test('signed band tracks independent high-precision projections across the overtake', () => {
  for (const [i,name] of ['console','sine','scalar'].entries()) {
    for (const step of [86,120,121,256]) {
      const expected = audit.find(line => line.startsWith(`${name},${step},`)).split(',').slice(2).map(Number);
      const {coeff, band} = project(evolve(samples[i], step, i === 2 ? .625 : .6249999999999999, 1));
      const scale = Math.max(...expected.map(Math.abs));
      for (let k = 0; k < coeff.length; k++) assert.ok(Math.abs(expected[k]-coeff[k]) < scale * 1e-10);
      for (let j = 1; j < 40; j++) {
        const envelope = expected.reduce((sum,a,k) => sum + a*Math.sin((11-k)*Math.PI*j/40), 0);
        assert.ok(Math.abs(band[j] - (-1)**(j+1)*envelope) < scale * 1e-10);
      }
    }
  }
});

test('removing alternation exposes the same slow wave after odd and even steps', () => {
  for (const k of [29, 37, 38, 39]) {
    const { nodes, gain } = wave(k, .625);
    for (const n of [0, 1, 8]) {
      const slow = envelope(evolve(nodes, n, .625, 1), n);
      slow.forEach((v, j) => {
        const expected = Math.abs(gain) ** n * Math.sin((40-k)*Math.PI*j/40);
        assert.ok(Math.abs(v - expected) < 1e-12);
      });
    }
  }
});

test('the leading share changes hands during replay A but finishes with 38 in B', () => {
  for (const [run, step, k, percent] of [[0,120,37], [0,121,39], [0,256,39,99.2], [1,256,38,57.6]]) {
    const { coeff, leader } = project(evolve(samples[run], step, .6249999999999999, 1));
    assert.equal(leader + 29, k);
    if (percent) assert.equal(Math.round(1000 * bandShare(coeff, leader)) / 10, percent);
  }
});
