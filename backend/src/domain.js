export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function requireText(value, name, max, min=1) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) throw new HttpError(400, `${name} must contain ${min}–${max} characters.`);
  return value.trim();
}
export function examInput(body) {
  const title = requireText(body.title, 'Title', 100);
  const description = requireText(body.description || 'Practice assessment', 'Description', 1000);
  const duration = Number(body.duration);
  if (!Number.isInteger(duration) || duration < 1 || duration > 180) throw new HttpError(400, 'Duration must be 1–180 minutes.');
  if (!Array.isArray(body.questions) || !body.questions.length || body.questions.length > 50) throw new HttpError(400, 'Add 1–50 questions.');
  const questions = body.questions.map((q,i) => {
    if (!q || !Array.isArray(q.options) || q.options.length !== 4 || !Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) throw new HttpError(400, `Question ${i+1} requires four options and a correct answer.`);
    const options = q.options.map(o=>requireText(o, 'Option', 250));
    if (new Set(options).size !== 4) throw new HttpError(400,'Options must be distinct.');
    return {text:requireText(q.text,'Question',500),options,correct:q.correct};
  });
  return {title,description,duration,questions};
}
export function publicExam(exam, includeQuestions=false) {
  return {_id:exam._id,title:exam.title,description:exam.description,duration:exam.duration,questionCount:exam.questions.length,
    ...(includeQuestions?{questions:exam.questions.map(({text,options})=>({text,options}))}:{})};
}
export function validateAnswer(index, choice, count) {
  if (!Number.isInteger(index)||index<0||index>=count||!Number.isInteger(choice)||choice<0||choice>3) throw new HttpError(400,'Invalid question or answer.');
}
export function grade(questions, answers) {
  const score=questions.reduce((sum,q,i)=>sum+(answers[String(i)]===q.correct ? 1 : 0),0);
  return {score,total:questions.length,percentage:Math.round(100*score/questions.length)};
}
export const observationLabels = Object.freeze({
  no_face:'No face detected', multiple_faces:'Multiple faces detected', phone:'Possible phone detected',
  tab_hidden:'Exam tab became hidden', fullscreen_exit:'Fullscreen exited', camera_off:'Camera monitoring stopped'
});
export function validateObservation(kind) {
  if (typeof kind!=='string'||!Object.hasOwn(observationLabels,kind)) throw new HttpError(400,'Unknown observation.');
  return observationLabels[kind];
}
export const expired=(deadline,now=Date.now())=>new Date(deadline).getTime()<=now;
