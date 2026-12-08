export function buildRelationshipPayload(form, { lead }) {
  const assignedTo = form.assignedTo?._id || form.assignedTo;
  if (lead && !assignedTo) throw new Error('Select an active Sales Representative.');
  const body = {
    ...form,
    company: form.company?._id || form.company,
    assignedTo,
  };

  if (lead) body.contact = form.contact?._id || form.contact || null;
  else delete body.contact;

  for (const field of ['_id', 'createdBy', 'updatedBy', 'createdAt', 'updatedAt']) delete body[field];
  return body;
}
