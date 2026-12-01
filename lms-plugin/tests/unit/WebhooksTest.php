<?php
/**
 * Integrations › Webhooks: the JSON body sent for an event.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Integrations\Webhooks;

final class WebhooksTest extends TestCase {

	public function test_body_shape() {
		$b = Webhooks::body( 'enrolled', array( 'course' => array( 'id' => 5 ) ), 1796083200, 'https://academy.example/' );
		$this->assertSame( array( 'event', 'sent_at', 'site', 'data' ), array_keys( $b ) );
		$this->assertSame( 'enrolled', $b['event'] );
		$this->assertSame( '2026-12-01T00:00:00Z', $b['sent_at'] );
		$this->assertSame( 5, $b['data']['course']['id'] );
	}
}
