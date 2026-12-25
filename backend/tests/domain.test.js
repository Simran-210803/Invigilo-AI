import {test} from 'node:test';
import assert from 'node:assert/strict';
import {examInput,publicExam,grade,validateAnswer,validateObservation,expired} from '../src/domain.js';
const fixture={title:'Test',description:'Demo',duration:10,questions:[{text:'Q1?',options:['A','B','C','D'],correct:1},{text:'Q2?',options:['A','B','C','D'],correct:0}]};
test('valid exam and projection hides keys',()=>{const e=examInput(fixture);assert.equal(e.questions.length,2);assert.equal(publicExam(e,true).questions[0].correct,undefined);assert.equal(publicExam(e).questions,undefined);});
test('reject malformed exam',()=>{assert.throws(()=>examInput({...fixture,duration:0}));assert.throws(()=>examInput({...fixture,questions:[{...fixture.questions[0],correct:4}]}));});
test('answers validated and missing answer not correct',()=>{assert.throws(()=>validateAnswer(0,4,2));assert.throws(()=>validateAnswer(-1,0,2));assert.doesNotThrow(()=>validateAnswer(1,0,2));assert.deepEqual(grade(fixture.questions,{'0':1}),{score:1,total:2,percentage:50});});
test('observation whitelist and deadlines',()=>{assert.equal(validateObservation('phone'),'Possible phone detected');assert.throws(()=>validateObservation('cheating'));assert.throws(()=>validateObservation('toString'));assert.equal(expired(new Date(1000),1000),true);assert.equal(expired(new Date(1001),1000),false);});
