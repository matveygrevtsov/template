import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Form from '@rjsf/core';
import validator from '@rjsf/validator-ajv8';
import { RJSFSchema } from '@rjsf/utils';

const simpleSchema: RJSFSchema = {
  type: 'object',
  properties: {
    name: {
      type: 'string',
      title: 'Name',
    },
    age: {
      type: 'number',
      title: 'Age',
    },
  },
  required: ['name'],
};

describe('Form (@rjsf/core)', () => {
  it('renders fields based on schema', () => {
    render(<Form schema={simpleSchema} validator={validator} />);

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/age/i)).toBeInTheDocument();
  });

  it('renders submit button by default', () => {
    render(<Form schema={simpleSchema} validator={validator} />);

    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
  });

  it('shows validation error when required field is empty on submit', () => {
    const { container } = render(<Form schema={simpleSchema} validator={validator} />);

    // Suppress RJSF's internal "Form validation failed" console.error log.
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

    // Use fireEvent.submit directly on the form to bypass jsdom's native
    // HTML5 constraint validation and let RJSF run its own AJV-based validation.
    fireEvent.submit(container.querySelector('form')!);

    consoleError.mockRestore();

    expect(screen.getAllByText(/must have required property/i).length).toBeGreaterThan(0);
  });

  it('calls onSubmit with form data when valid', async () => {
    const onSubmit = jest.fn();
    render(<Form schema={simpleSchema} validator={validator} onSubmit={onSubmit} />);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/name/i), 'Alice');
    await user.click(screen.getByRole('button', { name: /submit/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].formData).toEqual({ name: 'Alice' });
  });
});
