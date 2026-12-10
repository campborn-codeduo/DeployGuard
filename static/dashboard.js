
(() => {

    'use strict';

    const $ = (id) => document.getElementById(id);

    const button = $('check-button');
    const code = $('json-box');


    // =========================================
    // FORMAT JSON RESPONSE
    // =========================================

    function renderJSON(data) {

        // Render API values safely as text.
        code.replaceChildren();

        const entries = Object.entries(data);

        code.append('{\n');

        entries.forEach(([key, value], index) => {

            const k = document.createElement('span');

            k.className = 'json-key';
            k.textContent = JSON.stringify(key);

            const v = document.createElement('span');

            v.className = 'json-value';
            v.textContent = JSON.stringify(value);

            code.append(
                '  ',
                k,
                ': ',
                v,
                index < entries.length - 1
                    ? ',\n'
                    : '\n'
            );

        });

        code.append('}');
    }


    // =========================================
    // UPDATE APPLICATION HEALTH STATUS
    // =========================================

    function updateHealth(
        data,
        status,
        transportError = false
    ) {

        const healthy =
            !transportError &&
            status === 200 &&
            data.status === 'healthy';

        const state = healthy ? 'good' : 'bad';


        // Update status colours

        [
            'global-status',
            'health-card',
            'health-stage',
            'http-status'
        ].forEach(id => {

            $(id).classList.remove(
                'good',
                'bad',
                'pending',
                'neutral'
            );
            
            $(id).classList.add(state);

        });


        // Update navigation status

        $('global-label').textContent =
            healthy
                ? 'Application operational'
                : transportError
                    ? 'Application unreachable'
                    : 'Application unhealthy';


        // Update health status card

        $('health-label').textContent =
            healthy
                ? 'Healthy'
                : transportError
                    ? 'Unavailable'
                    : 'Unhealthy';


        $('health-detail').textContent =
            healthy
                ? 'Health check passing'
                : transportError
                    ? 'Unable to verify application'
                    : 'Health check failing';


        // Update pipeline health check stage

        $('stage-health').textContent =
            healthy ? '✓ Passed' : '× Failed';

            $('stage-summary').textContent =
    healthy
        ? 'Health check passed'
        : 'Health check failed';


        // Update HTTP status code

        $('http-status').textContent =
            transportError
                ? 'No valid response'
                : status === 200
                    ? '200 OK'
                    : status === 503
                        ? '503 Service Unavailable'
                        : `HTTP ${status}`;


        // Update application version

        if (data.version) {

            $('version-value').textContent =
                `v${data.version}`;

        }


        // Update environment information

        if (data.environment) {

            $('environment-value').textContent =
                data.environment.charAt(0).toUpperCase() +
                data.environment.slice(1);

            document
                .querySelectorAll('[data-env]')
                .forEach(el => {

                    el.classList.toggle(
                        'selected',
                        el.dataset.env === data.environment
                    );

                });

        }


        // Update JSON response panel

        renderJSON(data);


        // Display last health check time

        $('response-note').textContent =
            `Last checked at ${new Date().toLocaleTimeString()}. ${
                transportError
                    ? 'Retry after the service recovers.'
                    : 'Live response from /health.'
            }`;

    }


    // =========================================
    // EXECUTE LIVE HEALTH CHECK
    // =========================================

    async function runCheck() {

        button.disabled = true;

button.querySelector('span').textContent =
    'Checking…';

$('global-label').textContent =
    'Verifying application';

$('health-label').textContent =
    'Checking…';

$('health-detail').textContent =
    'Sending request to health endpoint';

$('stage-health').textContent =
    'Checking…';

$('stage-summary').textContent =
    'Health check in progress';

$('http-status').textContent =
    'Requesting…';

$('json-box').textContent =
    '// Sending GET request to /health...';

$('response-note').textContent =
    'Checking application health...';

[
    'global-status',
    'health-card',
    'health-stage',
    'http-status'
].forEach(id => {

    $(id).classList.remove('good', 'bad');
    $(id).classList.add('pending');

});


        // Configure a five-second request timeout

        const controller = new AbortController();

        const timer = setTimeout(
            () => controller.abort(),
            5000
        );


        try {

            // Send HTTP request to Flask backend

            const response = await fetch('/health', {

                cache: 'no-store',

                signal: controller.signal,

                headers: {
                    Accept: 'application/json'
                }

            });


            // Retrieve JSON response

            const data = await response.json();


            // Refresh dashboard information

            updateHealth(data, response.status);

        } catch (error) {

            // Handle unavailable server or invalid response

            updateHealth(

                {
                    status: 'unreachable',
                    message:
                        'Health endpoint unavailable or returned invalid JSON'
                },

                0,
                true

            );

        } finally {

            clearTimeout(timer);

            button.disabled = false;

            button.querySelector('span').textContent =
                'Run health check';

        }

    }


    // =========================================
    // HEALTH CHECK BUTTON EVENT
    // =========================================

    button.addEventListener('click', runCheck);


    // =========================================
    // NAVIGATION INTERACTION
    // =========================================

    document
        .querySelectorAll('.topbar nav a')
        .forEach(link => {

            link.addEventListener('click', () => {

                document
                    .querySelectorAll('.topbar nav a')
                    .forEach(a => {

                        a.classList.toggle(
                            'active',
                            a === link
                        );

                    });

            });

        });


    // =========================================
    // INITIALISE JSON RESPONSE PANEL
    // =========================================

   

})();
