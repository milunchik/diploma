'use client';

import { useState } from 'react';

const initialEventWeights = [
  { label: 'Search', value: 2 },
  { label: 'Product view', value: 1 },
  { label: 'Extended view', value: 2 },
  { label: 'Like', value: 4 },
  { label: 'Save to wishlist', value: 5 },
  { label: 'Add to cart', value: 7 },
  { label: 'Purchase', value: 10 },
  { label: 'Positive review', value: 8 },
];

const initialCoefficients = [
  { symbol: 'α', label: 'Content similarity C(u, i)', value: 0.3 },
  { symbol: 'β', label: 'Collaborative score F(u, i)', value: 0.3 },
  { symbol: 'γ', label: 'Popularity P(i)', value: 0.15 },
  { symbol: 'δ', label: 'Behavioural score B(u, i)', value: 0.25 },
];

type SettingSliderProps = {
  label: string;
  value: number;
  initialValue?: number;
  min: number;
  max: number;
  step: number;
  valueLabel: string;
  symbol?: string;
  onChange: (value: number) => void;
};

function SettingSlider({
  label,
  value,
  initialValue,
  min,
  max,
  step,
  valueLabel,
  symbol,
  onChange,
}: SettingSliderProps) {
  return (
    <label className="admin-setting-slider">
      <span className="admin-setting-label">
        <span>
          {symbol ? <strong>{symbol}</strong> : null}
          {label}
        </span>
        <span className="admin-setting-value">
          {initialValue === undefined ? null : (
            <small>initial {initialValue}</small>
          )}
          <b>{valueLabel}</b>
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function SettingsBody({ notify }: { notify: (m: string) => void }) {
  const [eventWeights, setEventWeights] = useState(
    initialEventWeights.map((item) => item.value),
  );
  const [coefficients, setCoefficients] = useState(
    initialCoefficients.map((item) => item.value),
  );
  const [analysisPeriod, setAnalysisPeriod] = useState('90');
  const [recommendationCount, setRecommendationCount] = useState(12);
  const coefficientSum = coefficients.reduce((sum, value) => sum + value, 0);
  const coefficientsAreValid = Math.abs(coefficientSum - 1) < 0.001;

  const resetSettings = () => {
    setEventWeights(initialEventWeights.map((item) => item.value));
    setCoefficients(initialCoefficients.map((item) => item.value));
    setAnalysisPeriod('90');
    setRecommendationCount(12);
    notify('Prototype settings reset to initial values');
  };

  return (
    <div className="admin-settings-page">
      <header className="admin-settings-header">
        <div>
          <p className="eyebrow">Recommendation engine</p>
          <h1>Personalization settings</h1>
          <p>
            Event weights, hybrid coefficients, analysis period and number of
            recommendations. Changing them here does not run any real
            computation.
          </p>
        </div>
        <div className="admin-settings-actions">
          <button
            type="button"
            className="admin-secondary-button"
            onClick={resetSettings}
          >
            Reset to initial values
          </button>
          <button
            type="button"
            className="admin-primary-button"
            disabled={!coefficientsAreValid}
            onClick={() => notify('Prototype personalization settings saved')}
          >
            Save settings
          </button>
        </div>
      </header>

      <div className="admin-settings-grid">
        <section className="admin-settings-card admin-event-card">
          <h2>Event weights</h2>
          <p>
            How strongly each buyer action counts towards interest in a product
            (0–10).
          </p>
          <div className="admin-settings-list">
            {initialEventWeights.map((item, index) => (
              <SettingSlider
                key={item.label}
                label={item.label}
                value={eventWeights[index]}
                initialValue={item.value}
                min={0}
                max={10}
                step={1}
                valueLabel={String(eventWeights[index])}
                onChange={(value) =>
                  setEventWeights((current) =>
                    current.map((itemValue, itemIndex) =>
                      itemIndex === index ? value : itemValue,
                    ),
                  )
                }
              />
            ))}
          </div>
        </section>

        <div className="admin-settings-column">
          <section className="admin-settings-card admin-coefficient-card">
            <h2>Hybrid coefficients</h2>
            <p>
              Non-negative, and their sum must equal 1. Starting values here
              are prototype placeholders.
            </p>
            <div className="admin-formula" aria-label="Hybrid score formula">
              S(u, i) = α·C(u, i) + β·F(u, i) + γ·P(i) + δ·B(u, i)
            </div>
            <div className="admin-settings-list coefficient-list">
              {initialCoefficients.map((item, index) => (
                <SettingSlider
                  key={item.symbol}
                  symbol={item.symbol}
                  label={item.label}
                  value={coefficients[index]}
                  min={0}
                  max={1}
                  step={0.05}
                  valueLabel={coefficients[index].toFixed(2)}
                  onChange={(value) =>
                    setCoefficients((current) =>
                      current.map((itemValue, itemIndex) =>
                        itemIndex === index ? value : itemValue,
                      ),
                    )
                  }
                />
              ))}
            </div>
            <div
              className={`admin-sum-status ${coefficientsAreValid ? 'valid' : 'invalid'}`}
              role="status"
            >
              Sum: <b>{coefficientSum.toFixed(2)}</b> —{' '}
              {coefficientsAreValid ? 'valid' : 'must equal 1.00'}
            </div>
          </section>

          <section className="admin-settings-card admin-scope-card">
            <h2>Scope</h2>
            <p>
              Prototype placeholder values — the concept does not fix these
              defaults.
            </p>
            <div className="admin-scope-grid">
              <label>
                Analysis period
                <select
                  value={analysisPeriod}
                  onChange={(event) => setAnalysisPeriod(event.target.value)}
                >
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                  <option value="180">Last 180 days</option>
                </select>
              </label>
              <label>
                Number of recommendations
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={recommendationCount}
                  onChange={(event) =>
                    setRecommendationCount(Number(event.target.value))
                  }
                />
              </label>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
