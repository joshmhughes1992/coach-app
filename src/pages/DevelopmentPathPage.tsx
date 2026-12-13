import { developmentProgressGroups } from "../data/developmentProgressData";

export default function DevelopmentPathPage() {
    return (
        <div>
            <h1>Development Path</h1>

            {developmentProgressGroups.map(group => (
                <div key={group.id}>
                    <h2>{group.title}</h2>

                    {group.steps.map(step => (
                        <p key={step.id}>
                            {step.id} - {step.title}
                        </p>
                    ))}
                </div>
            ))}
        </div>
    );
}