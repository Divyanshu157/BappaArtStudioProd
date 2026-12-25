import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { sendInquiry } from '../lib/inquiry.mjs';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Instagram,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react';
import Layout from '@/src/components/layout/Layout';

const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();

const Contact = () => {
  const [params] = useSearchParams();
  const product = params.get('product')?.trim().slice(0, 100) || '';
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const pending = useRef(false);
  const formArea = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (location.hash === '#commission-form' || isSubmitted)
      formArea.current?.scrollIntoView({ block: 'start' });
  }, [isSubmitted, product]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const data = new FormData(event.currentTarget);
    const read = (name: string) => String(data.get(name) ?? '').trim();
    const phone = read('phone');
    const digits = phone.replace(/\D/g, '');
    if (!read('name') || !read('message'))
      return setError(
        'Enter your name and a short description of your request.',
      );
    if (
      !/^\+?[0-9 ()-]+$/.test(phone) ||
      digits.length < 7 ||
      digits.length > 15
    )
      return setError(
        'Enter a phone number with 7 to 15 digits, including your country code if needed.',
      );
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(read('email')))
      return setError('Please check your email address.');
    const action = (event.nativeEvent as SubmitEvent).submitter;
    const channel = action instanceof HTMLButtonElement ? action.value : '';
    if (data.has('botcheck')) return;
    if (!accessKey || channel === 'whatsapp' || channel === 'email') {
      const draft = [
        product ? 'Quote for ' + product : 'Custom moorti inquiry',
        read('message'),
        'Material preference: ' + read('material'),
        read('name'),
        phone,
        read('email'),
      ].join('\n');
      setError('');
      if (channel === 'email') {
        location.href =
          'mailto:sharmapriyanshi584@gmail.com?subject=' +
          encodeURIComponent('Bappa Art Studio inquiry') +
          '&body=' +
          encodeURIComponent(draft);
      } else {
        window.open(
          'https://wa.me/917665772090?text=' + encodeURIComponent(draft),
          '_blank',
          'noopener,noreferrer',
        );
      }
      return;
    }
    pending.current = true;
    setIsSubmitting(true);
    setError('');
    try {
      const status = await sendInquiry(accessKey, data, product);
      if (status === 'limited')
        return setError(
          'Online requests are temporarily limited. Please use WhatsApp or email below.',
        );
      if (status !== 'accepted') throw Error('Unconfirmed submission');
      setIsSubmitted(true);
    } catch {
      setError(
        'We could not confirm your request. Please retry or contact the studio on WhatsApp.',
      );
    } finally {
      pending.current = false;
      setIsSubmitting(false);
    }
  }

  const field = 'enquiry-field';
  return (
    <Layout>
      <div className="atelier enquiries">
        <section className="painted-banner city">
          <div className="wrap">
            <p className="eyebrow">Contact the studio</p>
            <h1>Commission a marble moorti</h1>
            <p>
              Tell our Jaipur artisans about the space, the design and the
              details that matter to you.
            </p>
          </div>
        </section>
        <div className="wrap enquiry-layout">
          <section ref={formArea} id="commission-form">
            <h2>Request a quote</h2>
            {product && (
              <p className="mb-5 break-words ">Quote for {product}</p>
            )}
            {isSubmitted ? (
              <div role="status" className="rounded-3xl  p-8 text-center">
                <CheckCircle2 size={40} className="mx-auto mb-4 " />
                <h3 className="text-2xl font-semibold">Request submitted</h3>
                <p className="mt-3 ">
                  Thank you for contacting Bappa Art Studio. We’ll reply by
                  phone or email.
                </p>
                <button
                  className="mt-5  underline"
                  onClick={() => setIsSubmitted(false)}
                >
                  Send another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <fieldset
                  disabled={isSubmitting}
                  className="space-y-5 text-sm "
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label>
                      Full name
                      <input
                        name="name"
                        autoComplete="name"
                        required
                        maxLength={100}
                        className={field}
                      />
                    </label>
                    <label>
                      Phone number
                      <input
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        required
                        maxLength={30}
                        className={field}
                      />
                    </label>
                    <label>
                      Email address
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={254}
                        className={field}
                      />
                    </label>
                    <label>
                      Material preference
                      <select name="material" className={field}>
                        <option>Not sure</option>
                        <option>White Marble</option>
                        <option>Black Marble</option>
                        <option>Traditional Sandstone</option>
                      </select>
                    </label>
                  </div>
                  <label className="block">
                    Your request
                    <textarea
                      name="message"
                      required
                      maxLength={2500}
                      rows={4}
                      className={field}
                      defaultValue={
                        product
                          ? 'Please send me a quote for ' + product + '.'
                          : ''
                      }
                      placeholder="Tell us about your moorti, preferred size, delivery city and timeline."
                    />
                  </label>
                  <div hidden aria-hidden="true">
                    <input
                      type="checkbox"
                      name="botcheck"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>
                  <p className="">
                    We’ll use your details to respond to this inquiry.{' '}
                    {accessKey && (
                      <>
                        Online requests are processed by{' '}
                        <a
                          className="underline"
                          href="https://web3forms.com/privacy"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Web3Forms
                        </a>
                        .
                      </>
                    )}
                  </p>
                  {error && (
                    <p role="alert" className="">
                      {error}{' '}
                      <a
                        className="underline"
                        href="https://wa.me/917665772090"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Chat on WhatsApp
                      </a>
                    </p>
                  )}
                  {accessKey && (
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex w-full items-center justify-center gap-3 rounded-md bg-[#dfc18c] px-8 py-4 font-semibold uppercase tracking-widest text-black hover:bg-[#efcf94] disabled:opacity-70"
                    >
                      {isSubmitting ? 'Sending…' : 'Send request'}{' '}
                      <Send size={18} />
                    </button>
                  )}
                  <button
                    type="submit"
                    value="whatsapp"
                    className="flex w-full items-center justify-center gap-2 rounded-md border border-emerald-400/50 px-4 py-3  "
                  >
                    <MessageCircle size={18} /> Open request in WhatsApp
                  </button>
                  {(!accessKey || error) && (
                    <button
                      type="submit"
                      value="email"
                      className="flex w-full items-center justify-center gap-2 rounded-md border border-white/30 px-4 py-3  hover:bg-white/10"
                    >
                      <Mail size={18} /> Open request in email
                    </button>
                  )}
                  <p className="text-center text-xs ">
                    If you open a draft, tap Send in your app to share it with
                    the studio.
                  </p>
                </fieldset>
              </form>
            )}
          </section>
          <aside className="visit-card">
            <div className="visit-intro">
              <p className="eyebrow">Jaipur, Rajasthan</p>
              <h2>Visit our studio</h2>
            </div>
            <div className="visit-links">
              <div>
                <MapPin />
                <div>
                  Khejron Ka Rasta, Chandpole Bazar, Jaipur, Rajasthan 302001
                  <br />
                  <a
                    className="directions"
                    href="https://www.google.com/maps/dir/?api=1&destination=Bappa+Art+Studio%2C+Khejron+Ka+Rasta%2C+Jaipur%2C+Rajasthan"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Get directions ↗
                  </a>
                </div>
              </div>
              <a href="tel:+917665772090">
                <Phone />
                +91 76657 72090
              </a>
              <a href="tel:+919024288366">
                <Phone />
                +91 90242 88366
              </a>
              <a href="mailto:sharmapriyanshi584@gmail.com">
                <Mail />
                sharmapriyanshi584@gmail.com
              </a>
              <a
                href="https://wa.me/917665772090"
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle />
                Chat on WhatsApp
              </a>
              <a
                href="https://www.instagram.com/bappa_arts/"
                target="_blank"
                rel="noreferrer"
              >
                <Instagram />
                Visit Instagram
              </a>
            </div>
            <iframe
              title="Bappa Art Studio in Jaipur"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3557.4292246075!2d75.8113670778282!3d26.921603976641926!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396db1c03875a0d9%3A0xdd308243962bce8e!2sBappa%20art%20studio!5e0!3m2!1sen!2sin!4v1776077888290!5m2!1sen!2sin"
              loading="lazy"
            />
          </aside>
        </div>
      </div>
    </Layout>
  );
};
export default Contact;
