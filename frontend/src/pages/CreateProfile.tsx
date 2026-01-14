import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

// Constants for form options
const GENDERS = ['Woman', 'Man', 'Non-binary', 'Other'];
const CORE_VALUES = [
  'Family', 'Career', 'Adventure', 'Creativity', 'Security', 'Spirituality',
  'Independence', 'Community', 'Health', 'Learning', 'Wealth', 'Love',
  'Integrity', 'Freedom', 'Growth', 'Fun', 'Compassion', 'Achievement'
];
const INTERESTS = [
  'Reading', 'Hiking', 'Cooking', 'Travel', 'Music', 'Art', 'Gaming',
  'Fitness', 'Photography', 'Movies', 'Dancing', 'Writing', 'Gardening',
  'Yoga', 'Sports', 'Crafts', 'Tech', 'Food', 'Nature', 'Meditation'
];

type Step = 'basics' | 'personality' | 'values' | 'lifestyle' | 'communication' | 'interests' | 'prompts';

const STEPS: Step[] = ['basics', 'personality', 'values', 'lifestyle', 'communication', 'interests', 'prompts'];

export default function CreateProfile() {
  const [step, setStep] = useState<Step>('basics');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  // Form data
  const [basics, setBasics] = useState({
    display_name: '',
    age: 25,
    gender: '',
    looking_for: [] as string[],
    location: '',
    bio: '',
  });

  const [personality, setPersonality] = useState({
    openness: 50,
    conscientiousness: 50,
    extraversion: 50,
    agreeableness: 50,
    neuroticism: 50,
  });

  const [values, setValues] = useState({
    core_values: [] as string[],
    life_goals: {
      relationship_type: '',
      wants_children: '',
      career_ambition: '',
    },
    deal_breakers: [] as string[],
  });

  const [lifestyle, setLifestyle] = useState({
    social_battery: '',
    ideal_weekend: '',
    sleep_schedule: '',
    cleanliness: '',
    pets: '',
    exercise_frequency: '',
    diet: '',
    drinking: '',
    smoking: '',
  });

  const [communication, setCommunication] = useState({
    texting_style: '',
    response_time: '',
    love_language: '',
    conflict_style: '',
  });

  const [interests, setInterests] = useState<string[]>([]);

  const [prompts, setPrompts] = useState([
    { question: 'A perfect day for me looks like...', answer: '' },
    { question: "I'm looking for someone who...", answer: '' },
  ]);

  const currentStepIndex = STEPS.indexOf(step);
  const progress = ((currentStepIndex + 1) / STEPS.length) * 100;

  const nextStep = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEPS.length) {
      setStep(STEPS[nextIndex]);
    }
  };

  const prevStep = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setStep(STEPS[prevIndex]);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      // Create basic profile first
      await api.createProfile(basics);

      // Then update with all the detailed information
      await api.updateProfile({
        personality,
        values,
        lifestyle,
        communication,
        interests,
        prompts: prompts.filter(p => p.answer),
      });

      await refreshUser();
      navigate('/discover');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  const toggleArrayValue = (arr: string[], value: string, setter: (arr: string[]) => void) => {
    if (arr.includes(value)) {
      setter(arr.filter(v => v !== value));
    } else {
      setter([...arr, value]);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="text-center mb-2">
        <h2>
          {step === 'basics' && 'Tell us about yourself'}
          {step === 'personality' && 'Your personality'}
          {step === 'values' && 'Your values & goals'}
          {step === 'lifestyle' && 'Your lifestyle'}
          {step === 'communication' && 'How you connect'}
          {step === 'interests' && 'Your interests'}
          {step === 'prompts' && 'Show your personality'}
        </h2>
        <p>
          {step === 'basics' && 'The basics help us get started'}
          {step === 'personality' && 'These help us find compatible personalities'}
          {step === 'values' && 'Shared values are the #1 predictor of relationship success'}
          {step === 'lifestyle' && 'Day-to-day compatibility matters'}
          {step === 'communication' && 'Understanding how you communicate helps find the right match'}
          {step === 'interests' && 'Nice to have in common, but not essential'}
          {step === 'prompts' && 'Help others get to know the real you'}
        </p>
      </div>

      {error && <p className="form-error text-center mb-2">{error}</p>}

      <div className="card">
        {/* BASICS STEP */}
        {step === 'basics' && (
          <>
            <div className="form-group">
              <label className="form-label">What should we call you?</label>
              <input
                type="text"
                className="form-input"
                value={basics.display_name}
                onChange={(e) => setBasics({ ...basics, display_name: e.target.value })}
                placeholder="Your name or nickname"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Your age</label>
              <input
                type="number"
                className="form-input"
                value={basics.age}
                onChange={(e) => setBasics({ ...basics, age: parseInt(e.target.value) || 18 })}
                min={18}
                max={120}
              />
            </div>

            <div className="form-group">
              <label className="form-label">I am a...</label>
              <div className="radio-group">
                {GENDERS.map(g => (
                  <div
                    key={g}
                    className={`radio-item ${basics.gender === g ? 'selected' : ''}`}
                    onClick={() => setBasics({ ...basics, gender: g })}
                  >
                    {g}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">I'm interested in...</label>
              <div className="checkbox-group">
                {GENDERS.map(g => (
                  <div
                    key={g}
                    className={`checkbox-item ${basics.looking_for.includes(g) ? 'selected' : ''}`}
                    onClick={() => toggleArrayValue(basics.looking_for, g, (arr) => setBasics({ ...basics, looking_for: arr }))}
                  >
                    {g}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-input"
                value={basics.location}
                onChange={(e) => setBasics({ ...basics, location: e.target.value })}
                placeholder="City, Country"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea
                className="form-textarea"
                value={basics.bio}
                onChange={(e) => setBasics({ ...basics, bio: e.target.value })}
                placeholder="Tell potential matches a bit about yourself..."
                maxLength={2000}
              />
            </div>
          </>
        )}

        {/* PERSONALITY STEP */}
        {step === 'personality' && (
          <>
            <p className="form-hint mb-2">Move the sliders to describe yourself. Be honest - there are no wrong answers!</p>

            <div className="slider-container">
              <div className="slider-label">
                <span>Prefer routine</span>
                <span>Love new experiences</span>
              </div>
              <input
                type="range"
                className="slider"
                min={1}
                max={100}
                value={personality.openness}
                onChange={(e) => setPersonality({ ...personality, openness: parseInt(e.target.value) })}
              />
              <p className="form-hint text-center">Openness: {personality.openness}</p>
            </div>

            <div className="slider-container">
              <div className="slider-label">
                <span>Flexible & spontaneous</span>
                <span>Organized & planned</span>
              </div>
              <input
                type="range"
                className="slider"
                min={1}
                max={100}
                value={personality.conscientiousness}
                onChange={(e) => setPersonality({ ...personality, conscientiousness: parseInt(e.target.value) })}
              />
              <p className="form-hint text-center">Conscientiousness: {personality.conscientiousness}</p>
            </div>

            <div className="slider-container">
              <div className="slider-label">
                <span>Quiet & reserved</span>
                <span>Outgoing & energetic</span>
              </div>
              <input
                type="range"
                className="slider"
                min={1}
                max={100}
                value={personality.extraversion}
                onChange={(e) => setPersonality({ ...personality, extraversion: parseInt(e.target.value) })}
              />
              <p className="form-hint text-center">Extraversion: {personality.extraversion}</p>
            </div>

            <div className="slider-container">
              <div className="slider-label">
                <span>Direct & challenging</span>
                <span>Cooperative & trusting</span>
              </div>
              <input
                type="range"
                className="slider"
                min={1}
                max={100}
                value={personality.agreeableness}
                onChange={(e) => setPersonality({ ...personality, agreeableness: parseInt(e.target.value) })}
              />
              <p className="form-hint text-center">Agreeableness: {personality.agreeableness}</p>
            </div>

            <div className="slider-container">
              <div className="slider-label">
                <span>Calm & stable</span>
                <span>Sensitive & emotional</span>
              </div>
              <input
                type="range"
                className="slider"
                min={1}
                max={100}
                value={personality.neuroticism}
                onChange={(e) => setPersonality({ ...personality, neuroticism: parseInt(e.target.value) })}
              />
              <p className="form-hint text-center">Emotional sensitivity: {personality.neuroticism}</p>
            </div>
          </>
        )}

        {/* VALUES STEP */}
        {step === 'values' && (
          <>
            <div className="form-group">
              <label className="form-label">Your core values (pick 3-7)</label>
              <p className="form-hint mb-2">What matters most to you in life?</p>
              <div className="checkbox-group">
                {CORE_VALUES.map(v => (
                  <div
                    key={v}
                    className={`checkbox-item ${values.core_values.includes(v) ? 'selected' : ''}`}
                    onClick={() => {
                      if (values.core_values.includes(v)) {
                        setValues({ ...values, core_values: values.core_values.filter(x => x !== v) });
                      } else if (values.core_values.length < 7) {
                        setValues({ ...values, core_values: [...values.core_values, v] });
                      }
                    }}
                  >
                    {v}
                  </div>
                ))}
              </div>
              <p className="form-hint mt-1">Selected: {values.core_values.length}/7</p>
            </div>

            <div className="form-group">
              <label className="form-label">What type of relationship are you looking for?</label>
              <div className="radio-group">
                {['Long-term', 'Marriage', 'Something casual', 'Not sure yet'].map(type => (
                  <div
                    key={type}
                    className={`radio-item ${values.life_goals.relationship_type === type ? 'selected' : ''}`}
                    onClick={() => setValues({
                      ...values,
                      life_goals: { ...values.life_goals, relationship_type: type }
                    })}
                  >
                    {type}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Do you want children?</label>
              <div className="radio-group">
                {[
                  { value: 'definitely', label: 'Definitely' },
                  { value: 'yes', label: 'Yes' },
                  { value: 'open', label: 'Open to it' },
                  { value: 'no', label: 'No' },
                  { value: 'have_kids', label: 'I have kids' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${values.life_goals.wants_children === opt.value ? 'selected' : ''}`}
                    onClick={() => setValues({
                      ...values,
                      life_goals: { ...values.life_goals, wants_children: opt.value }
                    })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Career ambition level</label>
              <div className="radio-group">
                {[
                  { value: 'low', label: 'Work to live' },
                  { value: 'moderate', label: 'Balanced' },
                  { value: 'high', label: 'Career-focused' },
                  { value: 'very_high', label: 'Highly ambitious' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${values.life_goals.career_ambition === opt.value ? 'selected' : ''}`}
                    onClick={() => setValues({
                      ...values,
                      life_goals: { ...values.life_goals, career_ambition: opt.value }
                    })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* LIFESTYLE STEP */}
        {step === 'lifestyle' && (
          <>
            <div className="form-group">
              <label className="form-label">Social energy</label>
              <div className="radio-group">
                {[
                  { value: 'homebody', label: 'Homebody' },
                  { value: 'balanced', label: 'Balanced' },
                  { value: 'social_butterfly', label: 'Social butterfly' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${lifestyle.social_battery === opt.value ? 'selected' : ''}`}
                    onClick={() => setLifestyle({ ...lifestyle, social_battery: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Sleep schedule</label>
              <div className="radio-group">
                {[
                  { value: 'early_bird', label: 'Early bird' },
                  { value: 'flexible', label: 'Flexible' },
                  { value: 'night_owl', label: 'Night owl' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${lifestyle.sleep_schedule === opt.value ? 'selected' : ''}`}
                    onClick={() => setLifestyle({ ...lifestyle, sleep_schedule: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Exercise habits</label>
              <div className="radio-group">
                {[
                  { value: 'rarely', label: 'Rarely' },
                  { value: 'sometimes', label: 'Sometimes' },
                  { value: 'regularly', label: 'Regularly' },
                  { value: 'daily', label: 'Daily' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${lifestyle.exercise_frequency === opt.value ? 'selected' : ''}`}
                    onClick={() => setLifestyle({ ...lifestyle, exercise_frequency: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Drinking</label>
              <div className="radio-group">
                {[
                  { value: 'never', label: 'Never' },
                  { value: 'socially', label: 'Socially' },
                  { value: 'regularly', label: 'Regularly' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${lifestyle.drinking === opt.value ? 'selected' : ''}`}
                    onClick={() => setLifestyle({ ...lifestyle, drinking: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Smoking</label>
              <div className="radio-group">
                {[
                  { value: 'never', label: 'Never' },
                  { value: 'socially', label: 'Socially' },
                  { value: 'regularly', label: 'Regularly' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${lifestyle.smoking === opt.value ? 'selected' : ''}`}
                    onClick={() => setLifestyle({ ...lifestyle, smoking: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Ideal weekend</label>
              <input
                type="text"
                className="form-input"
                value={lifestyle.ideal_weekend}
                onChange={(e) => setLifestyle({ ...lifestyle, ideal_weekend: e.target.value })}
                placeholder="Describe your perfect weekend..."
              />
            </div>
          </>
        )}

        {/* COMMUNICATION STEP */}
        {step === 'communication' && (
          <>
            <div className="form-group">
              <label className="form-label">Texting style</label>
              <div className="radio-group">
                {[
                  { value: 'frequent_short', label: 'Frequent short messages' },
                  { value: 'occasional_long', label: 'Occasional longer messages' },
                  { value: 'mixed', label: 'Mix of both' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${communication.texting_style === opt.value ? 'selected' : ''}`}
                    onClick={() => setCommunication({ ...communication, texting_style: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Response time</label>
              <div className="radio-group">
                {[
                  { value: 'quick_replies', label: 'Quick replies' },
                  { value: 'thoughtful_delay', label: 'Thoughtful responses (may take time)' },
                  { value: 'varies', label: 'It varies' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${communication.response_time === opt.value ? 'selected' : ''}`}
                    onClick={() => setCommunication({ ...communication, response_time: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Love language</label>
              <p className="form-hint mb-2">How do you prefer to give and receive love?</p>
              <div className="radio-group">
                {[
                  { value: 'words', label: 'Words of affirmation' },
                  { value: 'acts', label: 'Acts of service' },
                  { value: 'gifts', label: 'Gifts' },
                  { value: 'time', label: 'Quality time' },
                  { value: 'touch', label: 'Physical touch' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${communication.love_language === opt.value ? 'selected' : ''}`}
                    onClick={() => setCommunication({ ...communication, love_language: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">How do you handle conflict?</label>
              <div className="radio-group">
                {[
                  { value: 'discuss_immediately', label: 'Discuss right away' },
                  { value: 'cool_off_first', label: 'Cool off, then discuss' },
                  { value: 'avoid', label: 'Prefer to avoid conflict' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`radio-item ${communication.conflict_style === opt.value ? 'selected' : ''}`}
                    onClick={() => setCommunication({ ...communication, conflict_style: opt.value })}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* INTERESTS STEP */}
        {step === 'interests' && (
          <>
            <p className="form-hint mb-2">
              Pick some interests. Remember: shared hobbies are nice but don't predict compatibility -
              that's why they're weighted lowest in our matching!
            </p>
            <div className="checkbox-group">
              {INTERESTS.map(interest => (
                <div
                  key={interest}
                  className={`checkbox-item ${interests.includes(interest) ? 'selected' : ''}`}
                  onClick={() => toggleArrayValue(interests, interest, setInterests)}
                >
                  {interest}
                </div>
              ))}
            </div>
          </>
        )}

        {/* PROMPTS STEP */}
        {step === 'prompts' && (
          <>
            <p className="form-hint mb-2">
              Answer these prompts to help others get a sense of who you are.
            </p>
            {prompts.map((prompt, index) => (
              <div key={index} className="form-group">
                <label className="form-label">{prompt.question}</label>
                <textarea
                  className="form-textarea"
                  value={prompt.answer}
                  onChange={(e) => {
                    const newPrompts = [...prompts];
                    newPrompts[index].answer = e.target.value;
                    setPrompts(newPrompts);
                  }}
                  maxLength={500}
                  placeholder="Your answer..."
                />
              </div>
            ))}
          </>
        )}
      </div>

      <div className="flex gap-2" style={{ marginTop: '1rem' }}>
        {currentStepIndex > 0 && (
          <button onClick={prevStep} className="btn btn-secondary" style={{ flex: 1 }}>
            Back
          </button>
        )}
        {currentStepIndex < STEPS.length - 1 ? (
          <button onClick={nextStep} className="btn btn-primary" style={{ flex: 1 }}>
            Continue
          </button>
        ) : (
          <button onClick={handleSubmit} className="btn btn-success" style={{ flex: 1 }} disabled={loading}>
            {loading ? 'Creating profile...' : 'Complete Profile'}
          </button>
        )}
      </div>
    </div>
  );
}
