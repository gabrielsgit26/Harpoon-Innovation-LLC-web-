export type ReviewTemplate = {
  name: string;
  role: string;
  rating: number;
  message: string;
};

//
// Static review content maintained in the project repository.
// These entries are not stored in the reviews database.
//
export const reviewTemplates: ReviewTemplate[] = [
  {
    name: "AI Training Collaborator",
    role: "AI training & technical guidance",
    rating: 5,
    message:
      "I have gained valuable experience working with Harpoon Innovation. Their technical team provided excellent guidance throughout the AI training process, helping us understand each stage, identify the necessary steps, complete tasks efficiently, and maintain high-quality results. What I appreciated most was their hands-on technical assistance and their commitment to helping collaborators overcome challenges quickly and stay on track."
  },
  {
    name: "Project Collaborator",
    role: "Technical support & collaboration",
    rating: 5,
    message:
      "The technical assistance from Harpoon Innovation made a significant difference in my experience. Their team was responsive, knowledgeable, and supportive from the initial stages through to understanding project requirements. Their collaborative approach encouraged knowledge sharing, helped us resolve challenges effectively, and ultimately made the overall AI training experience much smoother."
  }
];
